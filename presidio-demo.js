/**
 * presidio-demo.js
 * * A simple Node.js script to demonstrate PII scanning using a local
 * Microsoft Presidio instance running in Podman.
 */

const axios = require('axios');
const winston = require('winston');

// 1. Configure Winston Logger for better console output
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message }) => {
            return `${timestamp} [${level.toUpperCase()}]: ${message}`;
        })
    ),
    transports: [
        new winston.transports.Console()
    ]
});

// 2. Configuration for Presidio Services (podman local setup)
const ANALYZER_URL = 'http://localhost:3000/analyze';
const ANONYMIZER_URL = 'http://localhost:3001/anonymize';

// 3. Sample Data with Mock PII
// NOTE: These are fake values for demonstration purposes.
const sampleDocuments = [
    {
        id: "doc-001",
        content: "Please contact the project lead, Sarah Connor, at sarah.connor@example.gov. Her phone number is 202-555-0199."
    },
    {
        id: "doc-002",
        content: "The subject's SSN is 102-12-3456. Please ensure this record is encrypted before storage."
    },
    {
        id: "doc-003",
        content: "System audit complete. No personal data found in this log entry."
    },
    {
        id: "doc-004",
        content: "Dear John Doe, your appointment is scheduled for 10/15/2024 at 3:00 PM. Please bring your ID: A123456789."
    },
    {
        id: "doc-005",
        content: "Reminder: The card number 4111 1111 1111 1111 expires on 12/25."
    }
];

// 4. Analysis & Anonymization Function
async function processDocument(doc) {
    try {
        logger.info(`Processing Document ID: ${doc.id}...`);

        // --- STEP 1: ANALYZE ---
        // Send text to the Analyzer to get the location of PII
        const analyzeResponse = await axios.post(ANALYZER_URL, {
            text: doc.content,
            language: "en",
            analyze_template: {
                all_fields: true
            }
        });

        const findings = analyzeResponse.data;

        if (findings.length === 0) {
            logger.info(`✅ No PII detected in ${doc.id}.`);
            console.log('-'.repeat(50));
            return;
        }

        // Log the warnings for what was found
        logger.warn(`⚠️  PII DETECTED in ${doc.id}:`);
        findings.forEach(finding => {
            const segment = doc.content.substring(finding.start, finding.end);
            logger.warn(`   - Found ${finding.entity_type} (Confidence: ${Math.round(finding.score * 100)}%): "${segment}"`);
        });

        // --- STEP 2: ANONYMIZE ---
        // Send the original text AND the findings to the Anonymizer
        // The Anonymizer uses the findings to know exactly what to replace
        const anonymizeResponse = await axios.post(ANONYMIZER_URL, {
            text: doc.content,
            analyzer_results: findings,
            anonymizers: {
                // customized rules can go here, e.g., mask with asterisk
                // default is to replace with <ENTITY_TYPE>
            }
        });

        const redactedText = anonymizeResponse.data.text;

        // Output the final safe version
        logger.info(`🔒 Anonymized Document Content:`);
        console.log(`\x1b[32m"${redactedText}"\x1b[0m`); // Prints in green for visibility

        console.log('-'.repeat(50));

    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            const port = error.address === '::1' || error.address === '127.0.0.1' ? error.port : 'unknown';
            logger.error(`Connection refused on port ${port}. Ensure both Podman containers (Analyzer:3000, Anonymizer:3001) are running.`);
        } else {
            logger.error(`Error processing document ${doc.id}: ${error.message}`);
        }
    }
}

// 5. Run the Demo
async function runDemo() {
    logger.info("Starting Presidio Analysis & Anonymization Demo...");
    console.log('-'.repeat(50));

    for (const doc of sampleDocuments) {
        await processDocument(doc);
    }

    logger.info("Demo complete.");
}

runDemo();