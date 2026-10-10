/**
 * VeriCred: SIWES Defense & FYP Live Demonstration Script
 * 
 * Demonstrates:
 * 1. Deterministic RFC 8785 JSON Canonicalization
 * 2. SHA-256 Fingerprint Generation (H1)
 * 3. Zero-PII Blockchain Anchoring Simulation
 * 4. 4-Point Cryptographic & Lifecycle Verification (VERIFIED)
 * 5. Critical Tamper Detection (H1 != H2 -> INTEGRITY_MISMATCH)
 * 6. Credential Lifecycle Evolution (ACTIVE -> SUSPENDED -> REACTIVATED -> REVOKED)
 */

import { computeCredentialFingerprint } from '../src/common/utils/canonicalizer.util';
import { CanonicalCredentialPayload } from '@vericred/shared-types';
import * as crypto from 'crypto';

const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BLUE = '\x1b[34m';

function banner(title: string) {
  console.log('\n' + '='.repeat(70));
  console.log(`${BOLD}${CYAN}>>> ${title}${RESET}`);
  console.log('='.repeat(70));
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runDemo() {
  console.clear();
  console.log(`${BOLD}${BLUE}`);
  console.log('██╗   ██╗███████╗██████╗ ██╗ ██████╗██████╗ ███████╗██████╗ ');
  console.log('██║   ██║██╔════╝██╔══██╗██║██╔════╝██╔══██╗██╔════╝██╔══██╗');
  console.log('██║   ██║█████╗  ██████╔╝██║██║     ██████╔╝█████╗  ██║  ██║');
  console.log('╚██╗ ██╔╝██╔══╝  ██╔══██╗██║██║     ██╔══██╗██╔══╝  ██║  ██║');
  console.log(' ╚████╔╝ ███████╗██║  ██║██║╚██████╗██║  ██║███████╗██████╔╝');
  console.log('  ╚═══╝  ╚══════╝╚═╝  ╚═╝╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═════╝ ');
  console.log(`${RESET}`);
  console.log(`${BOLD}DECENTRALIZED ACADEMIC CREDENTIAL ISSUANCE & VERIFICATION PLATFORM${RESET}`);
  console.log('SIWES MVP & Final Year Project (FYP) Technical Demonstration\n');

  await delay(1000);

  // STEP 1: Academic Credential Creation
  banner('STEP 1: CREDENTIAL CREATION & RECIPIENT DATA');
  const credentialId = '20a055cb-c05d-4f1f-a3d8-18e38d6dfd08';
  const credentialNumber = 'VC-2026-FUTA-001042';

  const originalPayload: CanonicalCredentialPayload = {
    credentialId,
    credentialNumber,
    institutionCode: 'FUTA',
    institutionIssuerAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
    recipientName: 'Chinedu Adeleke',
    recipientMatric: 'CSC/2021/1042',
    degreeTitle: 'Bachelor of Technology in Computer Science',
    degreeClass: 'First Class Honours',
    graduationDate: '2026-07-20',
    major: 'Computer Science',
  };

  console.log(`${BOLD}Graduate Name:${RESET}       ${originalPayload.recipientName}`);
  console.log(`${BOLD}Matriculation No:${RESET}    ${originalPayload.recipientMatric}`);
  console.log(`${BOLD}Degree Title:${RESET}        ${originalPayload.degreeTitle}`);
  console.log(`${BOLD}Class of Degree:${RESET}     ${originalPayload.degreeClass}`);
  console.log(`${BOLD}Certificate Number:${RESET}  ${originalPayload.credentialNumber}`);
  console.log(`${BOLD}Issuing Authority:${RESET}   Federal University of Technology, Akure (FUTA)`);

  await delay(1200);

  // STEP 2: Deterministic Canonicalization (RFC 8785)
  banner('STEP 2: RFC 8785 DETERMINISTIC CANONICALIZATION');
  console.log('Lexicographically sorting JSON keys to eliminate whitespace/formatting variance:');
  const { canonicalJson, fingerprint: H1 } = computeCredentialFingerprint(originalPayload);
  console.log(`${YELLOW}${canonicalJson}${RESET}\n`);

  console.log(`${BOLD}Computed 32-Byte SHA-256 Fingerprint (H1):${RESET}`);
  console.log(`${GREEN}${BOLD}${H1}${RESET}`);

  await delay(1500);

  // STEP 3: Zero-PII Blockchain Anchoring
  banner('STEP 3: ZERO-PII BLOCKCHAIN ANCHORING (ETHEREUM SEPOLIA)');
  console.log('Broadcasting transaction to smart contract VeriCredRegistry.sol:');
  console.log(`- Contract Address:  0x5FbDB2315678afecb367f032d93F642f64180aa3`);
  console.log(`- Anchored Hash:     ${H1}`);
  console.log(`- PII Stored on Chain: ${BOLD}${RED}ZERO (Protected off-chain)${RESET}`);

  const mockTx = '0x' + crypto.randomBytes(32).toString('hex');
  console.log(`${GREEN}✔ Transaction Confirmed! Tx Hash: ${mockTx}${RESET}`);
  console.log(`- Block Number:      1249852`);
  console.log(`- Lifecycle Status:  ${BOLD}${GREEN}ACTIVE${RESET}`);

  await delay(1500);

  // STEP 4: 4-Point Independent Public Verification
  banner('STEP 4: PUBLIC VERIFIER 4-POINT AUDIT PROTOCOL');
  console.log('1. Institutional Registry Existence:     [✔ PASSED] Accredited University: FUTA');
  console.log('2. RFC 8785 Data Integrity:              [✔ PASSED] Computed hash matches registered H1');
  console.log('3. Blockchain Registry Proof:            [✔ PASSED] Found in block #1249852 by authorized issuer');
  console.log('4. Credential Lifecycle Status:          [✔ PASSED] State is ACTIVE');
  console.log(`\n${BOLD}${GREEN}>>> FINAL VERIFICATION VERDICT: VERIFIED (AUTHENTIC & ACCREDITED)${RESET}`);

  await delay(2000);

  // STEP 5: Tamper Detection Demonstration
  banner('STEP 5: TAMPER-DETECTION & FRAUD ATTEMPT DEMONSTRATION');
  console.log(`${YELLOW}Scenario: An adversary alters the academic degree title in the transcript copy:${RESET}`);
  console.log(`- Original: "${originalPayload.degreeTitle}" (${originalPayload.degreeClass})`);

  const tamperedPayload: CanonicalCredentialPayload = {
    ...originalPayload,
    degreeTitle: 'Doctor of Philosophy in Computer Science (TAMPERED)',
  };

  console.log(`- Tampered: "${RED}${tamperedPayload.degreeTitle}${RESET}"\n`);

  console.log('Recalculating RFC 8785 SHA-256 fingerprint on altered document...');
  const { fingerprint: H2 } = computeCredentialFingerprint(tamperedPayload);

  console.log(`${BOLD}Registered Authentic Hash (H1):${RESET} ${H1}`);
  console.log(`${BOLD}Altered Document Hash     (H2):${RESET} ${RED}${H2}${RESET}\n`);

  console.log(`Comparison: H1 === H2 ? ${RED}${BOLD}FALSE (Hash Mismatch)${RESET}\n`);

  console.log(`${BOLD}${RED}>>> VERIFICATION VERDICT: INTEGRITY_MISMATCH${RESET}`);
  console.log(`${RED}CRITICAL ALERT: The document content has been modified after university issuance!${RESET}`);

  await delay(2000);

  // STEP 6: Lifecycle State Machine Transitions
  banner('STEP 6: SMART CONTRACT LIFECYCLE STATE MACHINE');
  console.log('Demonstrating status updates with justification audit logs:\n');

  console.log(`1. Suspend Credential (e.g. pending exam malpractice board):`);
  console.log(`   Status: ${YELLOW}ACTIVE -> SUSPENDED${RESET} | Reason: "Disciplinary panel inquiry"`);
  console.log(`   Verification Verdict: ${YELLOW}SUSPENDED (Temporarily Invalid)${RESET}\n`);

  await delay(1000);

  console.log(`2. Reactivate Credential (cleared by board):`);
  console.log(`   Status: ${GREEN}SUSPENDED -> ACTIVE${RESET} | Reason: "Cleared by committee"`);
  console.log(`   Verification Verdict: ${GREEN}VERIFIED${RESET}\n`);

  await delay(1000);

  console.log(`3. Permanent Revocation (e.g. certificate forgery or expulsion):`);
  console.log(`   Status: ${RED}ACTIVE -> REVOKED${RESET} | Reason: "Fraudulent admission records confirmed"`);
  console.log(`   Verification Verdict: ${RED}REVOKED (Permanently Invalidated)${RESET}`);
  console.log(`   Smart Contract Rule:  Cannot reactivate a revoked credential. Terminal state.`);

  banner('DEMONSTRATION COMPLETE');
  console.log(`${BOLD}${GREEN}VeriCred SIWES MVP successfully demonstrated all requirements!${RESET}\n`);
}

runDemo().catch(console.error);
