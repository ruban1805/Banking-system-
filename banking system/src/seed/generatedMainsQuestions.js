function makeQuestions(examSection, section, definitions, prefix) {
  return definitions.map(([topic, question, choices, correctIndex, solution, shortcut], index) => ({
    id: `${prefix}-${String(index + 1).padStart(2, '0')}`,
    examSection,
    section,
    topic,
    difficulty: 'Hard',
    question,
    options: choices.map((text, optionIndex) => ({ id: String.fromCharCode(97 + optionIndex), text })),
    correctAnswer: String.fromCharCode(97 + correctIndex),
    solution,
    shortcut,
    expectedTime: 45 + (index % 4) * 5,
    tags: [topic.toLowerCase(), 'mains', 'difficult'],
  }))
}

const COMPUTER_QUESTIONS = [
  ['Security', 'A transfer service builds SQL queries by concatenating a customer-supplied account number. Which change most directly prevents injected input from changing the query structure?', ['Use parameterized queries with bound values', 'Increase the database connection pool', 'Store the query in a spreadsheet', 'Disable transaction logging'], 0, 'Parameterized queries keep the SQL structure separate from user-supplied values, so input is treated as data rather than executable SQL.', 'Bind values through prepared statements; do not concatenate untrusted input.'],
  ['Security', 'A login requires both a password and a one-time code from an authenticator app. Which property makes this multifactor authentication rather than two-step use of one factor?', ['The factors come from different categories, knowledge and possession', 'The password is longer than eight characters', 'Both credentials are entered on the same screen', 'The code changes every minute'], 0, 'A password is a knowledge factor and an authenticator device is a possession factor. Using distinct categories makes the combination multifactor.', 'Two credentials from the same category are not necessarily two factors.'],
  ['Networking', 'A user receives a server certificate for a familiar company, but the certificate subject does not match the hostname being visited. What should the browser do?', ['Reject or warn because the certificate does not authenticate that hostname', 'Trust it because the issuing authority is familiar', 'Replace DNS with the certificate serial number', 'Accept it if the page uses a password'], 0, 'A trusted certificate must also be valid for the hostname requested. A subject-name mismatch means the presented certificate does not authenticate that site name.', 'Certificate trust includes both chain validation and hostname matching.'],
  ['Security', 'A customer wants to send confidential data so that only the bank can decrypt it. In public-key encryption, which key should encrypt the data?', ['The bank recipient’s public key', 'The bank recipient’s private key', 'The sender’s public key only', 'A public key published by any unrelated party'], 0, 'Encrypting with the recipient’s public key allows the corresponding private key, held by the bank, to decrypt the message.', 'For confidentiality, encrypt with the recipient’s public key.'],
  ['Security', 'A disaster-recovery plan states that no more than 15 minutes of transaction data may be lost after a failure. Which metric is being specified?', ['Recovery Point Objective (RPO)', 'Recovery Time Objective (RTO)', 'Mean Time Between Failures', 'Maximum Transaction Throughput'], 0, 'RPO defines the maximum tolerable data loss measured in time. A 15-minute RPO means recovery should not lose more than the most recent 15 minutes of data.', 'RPO is about data-loss tolerance; RTO is about restoration time.'],
  ['Security', 'A service must be restored within two hours after an outage. Which recovery metric expresses that target?', ['Recovery Time Objective (RTO)', 'Recovery Point Objective (RPO)', 'Round-trip time', 'Retention period'], 0, 'RTO is the target duration within which a service or process must be restored after disruption.', 'RTO measures recovery duration, not how much data can be lost.'],
  ['Computer Fundamentals', 'A storage array must continue serving data if one disk fails, with mirrored copies on two drives. Which RAID level directly describes this arrangement?', ['RAID 0 striping', 'RAID 1 mirroring', 'RAID 5 parity across at least three disks', 'JBOD without redundancy'], 1, 'RAID 1 mirrors data across drives, allowing service to continue after a single mirrored drive fails, subject to the array design.', 'RAID 1 is the direct mirroring level.'],
  ['Computer Fundamentals', 'A power loss erases the working contents of a computer’s main memory. Which memory characteristic explains this?', ['RAM is volatile', 'ROM is volatile', 'SSD cells are CPU registers', 'Cache is permanent storage'], 0, 'Main RAM is volatile memory: its contents are not retained when power is removed.', 'Volatile memory requires power to retain its contents.'],
  ['Computer Fundamentals', 'A processor repeatedly accesses nearby data and instructions. Which principle explains why a cache can improve performance?', ['Locality of reference', 'Referential integrity', 'Round-robin scheduling', 'Packet fragmentation'], 0, 'Temporal and spatial locality mean recently used or nearby data is likely to be used again, allowing a cache to serve accesses faster than main memory.', 'Caches benefit from temporal and spatial locality.'],
  ['Networking', 'A workstation joins a branch network and receives an IP address, gateway, and DNS settings automatically. Which protocol commonly provides this configuration?', ['DHCP', 'SMTP', 'SNMP trap only', 'SSH'], 0, 'DHCP dynamically leases network settings such as an IP address, subnet mask, gateway, and DNS servers to clients.', 'Automatic address and network configuration points to DHCP.'],
  ['Networking', 'Which IPv4 address belongs to the private 192.168.0.0/16 range?', ['192.168.10.4', '192.169.10.4', '192.18.10.4', '193.168.10.4'], 0, 'The private range 192.168.0.0/16 includes addresses whose first two octets are 192.168.', 'Check the first two octets against the private range.'],
  ['Networking', 'A mail client submits an outgoing message to its mail server. Which protocol is primarily used for sending the message?', ['SMTP', 'IMAP', 'POP3', 'ARP'], 0, 'SMTP is used to submit and relay outgoing email. IMAP and POP3 are commonly used to access received messages.', 'SMTP sends; IMAP and POP3 retrieve or synchronize mail.'],
  ['Networking', 'A user opens a secure website using the standard HTTPS service. Which default TCP port is associated with HTTPS?', ['21', '25', '80', '443'], 3, 'HTTPS conventionally uses TCP port 443. HTTP conventionally uses port 80.', 'HTTPS defaults to 443; HTTP defaults to 80.'],
  ['Database Basics', 'A report groups transactions by branch and filters out branches whose total exceeds a threshold. Which SQL clause filters the grouped totals?', ['WHERE', 'HAVING', 'ORDER BY', 'VALUES'], 1, 'HAVING filters groups after aggregation. WHERE filters individual rows before grouping.', 'Use HAVING for conditions on aggregate groups.'],
  ['Database Basics', 'Which property should a relational table’s primary key satisfy?', ['It uniquely identifies each row and cannot be NULL', 'It must contain a customer’s email address', 'It must be repeated in every row', 'It can refer only to a value in another table'], 0, 'A primary key uniquely identifies each row and must be non-null. It may be a natural or surrogate key.', 'Primary keys are unique and non-null.'],
  ['Database Basics', 'A table stores several phone numbers in a single comma-separated field. Which normalization requirement is most directly violated?', ['First normal form atomic-value requirement', 'Third normal form transitive-dependency rule', 'Entity integrity of a foreign key', 'A requirement that all tables have five columns'], 0, 'First normal form expects each field to hold a single value from its domain rather than a repeating list of values.', 'A list embedded in one cell violates atomicity in 1NF.'],
  ['Database Basics', 'A payment row references an account number that does not exist in the account table. Which database mechanism is designed to reject this orphan reference?', ['Foreign-key constraint', 'Nonclustered index alone', 'View alias', 'Stored procedure comment'], 0, 'A foreign-key constraint enforces referential integrity by requiring a referenced parent key to exist, subject to the configured rules.', 'Foreign keys enforce valid references between related tables.'],
  ['Database Basics', 'A table repeats a customer’s address on every transaction row, causing inconsistent updates. Which design change best addresses the redundancy?', ['Store customer details once in a customer table and reference the customer key', 'Add more copies of the address column', 'Disable all validation constraints', 'Sort the transaction table alphabetically'], 0, 'Separating customer attributes into a customer relation reduces repeated data and update anomalies; transaction rows can reference the customer key.', 'Normalize repeated entity data into a related table.'],
  ['Operating Systems', 'A process uses more memory than physical RAM, and the operating system moves inactive pages to secondary storage. Which mechanism is this?', ['Virtual memory paging', 'Packet switching', 'Disk mirroring', 'Instruction pipelining'], 0, 'Virtual memory paging moves pages between physical memory and backing storage so processes can address a larger virtual space than available RAM.', 'Pages moved between RAM and backing storage indicate virtual memory.'],
  ['Operating Systems', 'A low-priority process waits indefinitely because higher-priority processes repeatedly take the CPU. What scheduling problem is this?', ['Starvation', 'Thrashing', 'Deadlock recovery', 'Spooling'], 0, 'Starvation occurs when a process is repeatedly denied a needed resource, such as CPU time, because other processes are continually favored.', 'Indefinite postponement is starvation.'],
  ['Operating Systems', 'Two processes deadlock because each waits for a lock held by the other. Which prevention strategy directly breaks circular wait?', ['Require processes to acquire locks in one globally consistent order', 'Increase monitor resolution', 'Use a larger page size', 'Disable CPU caching'], 0, 'A strict global lock ordering prevents a cycle in resource acquisition: every process requests locks in the same order.', 'A consistent lock order prevents circular wait.'],
  ['Computer Fundamentals', 'A frame’s checksum detects that transmitted data changed, but does not identify or repair the changed bit. What function is being performed?', ['Error detection', 'Error correction', 'Encryption', 'Compression'], 0, 'A checksum or CRC can indicate that data was corrupted. Detection alone does not necessarily locate or correct the error.', 'Detecting corruption is distinct from correcting it.'],
  ['Security', 'A company encrypts files on storage media so that stolen drives do not expose readable records. Which protection is being applied?', ['Encryption at rest', 'End-to-end compression', 'Network address translation', 'Load balancing'], 0, 'Encryption at rest protects stored data on disks or other media. It complements access controls and key management.', 'Stored media protection is encryption at rest.'],
  ['Networking', 'An attacker sends traffic from many compromised devices until a banking site cannot serve legitimate users. What is this attack?', ['Distributed denial of service', 'Credential stuffing only', 'SQL normalization', 'Shoulder surfing'], 0, 'A distributed denial-of-service attack uses traffic from multiple sources to exhaust a service’s capacity and affect availability.', 'Many sources overwhelming service availability indicate DDoS.'],
  ['Security', 'A message falsely claims to be from a bank and urges a customer to enter credentials on a lookalike site. What is the attack technique?', ['Phishing', 'Tokenization', 'Hash collision testing', 'Data deduplication'], 0, 'Phishing uses deceptive communications and destinations to trick people into disclosing sensitive information.', 'A deceptive message that harvests credentials is phishing.'],
  ['Security', 'Why is a cryptographic password hash generally stored instead of an encrypted password that can be decrypted later?', ['A properly designed hash is one-way, so there is no decryption key to recover the password', 'Hashing guarantees every password is unique', 'Encryption cannot protect data at rest', 'A hash is the same as a compressed password'], 0, 'Password verification stores a salted, slow one-way hash and compares a newly computed verifier. A hash is not designed to be decrypted back to the original password.', 'Hashes are for verification; encryption is reversible with a key.'],
  ['Security', 'A network firewall rule permits approved application traffic and blocks disallowed connections. Which security function is it performing?', ['Traffic filtering according to policy', 'Replacing application authentication', 'Creating user passwords', 'Guaranteeing software is vulnerability-free'], 0, 'A firewall enforces network traffic policy by allowing or denying connections based on configured rules.', 'Firewalls filter traffic; they do not replace all other security controls.'],
  ['Computer Fundamentals', 'A payment application needs a documented interface to request account services from another system. What is the interface commonly called?', ['API', 'BIOS', 'OCR', 'DMA'], 0, 'An application programming interface defines operations and data contracts through which software components communicate.', 'A software-to-software contract is an API.'],
  ['MS Office', 'An analyst needs a compact summary of transaction totals by branch and month without editing the source rows. Which spreadsheet tool is best suited?', ['Pivot table', 'Spell checker', 'Slide master', 'Mail merge'], 0, 'A pivot table aggregates and reorganizes source data across categories such as branch and month without changing the original records.', 'Pivot tables summarize data across dimensions.'],
]

const AWARENESS_QUESTIONS = [
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'Which institution has the central development-finance and refinancing role for agriculture and rural development in India?', ['NABARD', 'SEBI', 'IRDAI', 'EXIM Bank'], 0, 'NABARD is the apex development financial institution for agriculture and rural development and provides refinance and development support.', 'Rural development finance and agricultural refinance point to NABARD.'],
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'A question concerns regulation of securities markets and investor protection. Which regulator is primarily responsible?', ['RBI', 'SEBI', 'IRDAI', 'NABARD'], 1, 'SEBI regulates the securities market and works to protect investors and promote market development.', 'Securities market regulation is SEBI’s mandate.'],
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'Which authority regulates and supervises the insurance sector in India?', ['SIDBI', 'SEBI', 'IRDAI', 'EXIM Bank'], 2, 'IRDAI is the statutory regulator for insurance and reinsurance business in India.', 'Insurance regulation points to IRDAI.'],
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'Which institution focuses on promotion, financing and development of the micro, small and medium enterprise sector?', ['SIDBI', 'NABARD', 'IRDAI', 'SEBI'], 0, 'SIDBI is the principal financial institution focused on promotion, financing and development of the MSME sector.', 'MSME development finance points to SIDBI.'],
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'An Indian exporter seeks institutional support for export and import finance. Which bank has this specialized mandate?', ['EXIM Bank of India', 'NABARD', 'SIDBI', 'DICGC'], 0, 'Export-Import Bank of India is a specialized financial institution supporting India’s international trade and export capability.', 'International trade finance points to EXIM Bank.'],
  ['Banking History & Terms', 'Who signs a one-rupee currency note issued by the Government of India?', ['The RBI Governor', 'The Finance Secretary', 'The SEBI Chairperson', 'The Cabinet Secretary'], 1, 'The one-rupee note is issued by the Government of India and bears the signature of the Finance Secretary, unlike other banknotes issued by RBI.', 'The one-rupee note is the government-issued exception.'],
  ['Banking History & Terms', 'Which statement about Indian banknotes is generally correct?', ['RBI issues banknotes except the one-rupee note', 'SEBI issues all banknotes', 'NABARD issues all banknotes below ₹100', 'Commercial banks independently print legal tender'], 0, 'The RBI has the banknote-issuing function, except for the one-rupee note, which is issued by the Government of India.', 'Remember the one-rupee note exception to RBI banknote issuance.'],
  ['Payment Systems (UPI, NEFT, RTGS, IMPS)', 'Which organization operates UPI as a retail payment system in India?', ['NPCI', 'SEBI', 'IRDAI', 'NABARD'], 0, 'The National Payments Corporation of India operates UPI as part of India’s retail payments infrastructure.', 'UPI’s system operator is NPCI.'],
  ['Payment Systems (UPI, NEFT, RTGS, IMPS)', 'How are NEFT transfers generally processed between participating banks?', ['In batches settled at regular intervals', 'Only as individually settled real-time gross transfers', 'Only through physical cheque exchange', 'Only during one annual settlement window'], 0, 'NEFT processes and settles transactions in batches at frequent intervals. It is available around the clock, but it is not the same settlement method as RTGS.', 'NEFT uses batch settlement; RTGS settles individually in real time.'],
  ['Payment Systems (UPI, NEFT, RTGS, IMPS)', 'Which description best fits RTGS?', ['Individual transfers are settled in real time on a gross basis', 'Transactions are settled only once each month', 'It is a card-network authorization message', 'It is a cheque image-clearing format'], 0, 'RTGS settles transfers individually and in real time, with settlement finality under the system rules.', 'Gross means individual settlement rather than netting batches.'],
  ['Payment Systems (UPI, NEFT, RTGS, IMPS)', 'What is the commonly specified minimum amount for a customer RTGS transfer in India?', ['₹10,000', '₹1 lakh', '₹2 lakh', '₹10 lakh'], 2, 'Customer RTGS transfers have a minimum amount of ₹2 lakh. RBI does not prescribe an upper ceiling for RTGS, although banks may apply their own limits.', 'The standard RTGS minimum is ₹2 lakh.'],
  ['Payment Systems (UPI, NEFT, RTGS, IMPS)', 'A UPI payment is addressed using a virtual payment address rather than sharing the beneficiary’s account details. What is this identifier commonly called?', ['UPI ID', 'IFSC batch', 'MICR string', 'Demat folio'], 0, 'A UPI ID, also called a virtual payment address, can address a payment without the payer entering the beneficiary account number and IFSC.', 'A virtual payment address is the UPI ID.'],
  ['Banking History & Terms', 'In the Indian interbank market, call money refers most specifically to funds borrowed or lent for:', ['Overnight maturity', 'Five-year maturity', 'A fixed ten-year maturity', 'A period exceeding one year by definition'], 0, 'Call money is short-term unsecured borrowing and lending, typically overnight. Notice money covers longer short-term periods under the applicable market convention.', 'Call money is the overnight segment.'],
  ['Banking History & Terms', 'Which description best fits commercial paper in the money market?', ['A short-term unsecured promissory note issued by eligible companies', 'A long-term secured housing loan', 'A government equity share', 'A retail deposit insurance certificate'], 0, 'Commercial paper is a short-term unsecured money-market instrument issued by eligible corporate borrowers to meet short-term funding needs.', 'Commercial paper is short-term and unsecured.'],
  ['Banking History & Terms', 'A certificate of deposit is best described as:', ['A negotiable money-market instrument issued by eligible banks or financial institutions', 'A government tax receipt that cannot be transferred', 'An insurance contract issued by SEBI', 'A long-term equity share'], 0, 'A certificate of deposit is a negotiable money-market instrument issued by eligible banks and financial institutions under applicable rules.', 'CDs are negotiable short-term deposit instruments.'],
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'A bank’s capital adequacy ratio compares eligible regulatory capital primarily with:', ['Risk-weighted assets and relevant exposure measures', 'Total employee salaries', 'The number of branches', 'Gross deposits only, without risk weights'], 0, 'Capital adequacy frameworks compare eligible capital with risk-weighted assets and other specified exposure measures to assess loss-absorbing capacity.', 'Capital adequacy is risk-sensitive, not simply capital divided by deposits.'],
  ['Banking History & Terms', 'For a standard term loan, an account is generally classified as an NPA when interest or principal remains overdue for more than:', ['30 days', '60 days', '90 days', '180 days in every case'], 2, 'For most standard term-loan accounts, the general NPA norm is overdue for more than 90 days, subject to the applicable regulatory rules and product-specific treatment.', 'The general term-loan threshold is more than 90 days overdue.'],
  ['Banking History & Terms', 'A bank reports a rise in CASA deposits. Which deposits are included in CASA?', ['Current-account and savings-account deposits', 'Certificates of deposit and commercial paper', 'Cash reserves and statutory liquidity assets', 'Capital and securities accounts'], 0, 'CASA combines current-account and savings-account deposits, which are generally lower-cost sources of bank funding.', 'CASA expands to current account and savings account.'],
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'Which activity is central to customer due diligence under KYC requirements?', ['Establishing and verifying customer identity and understanding the relationship purpose', 'Guaranteeing a customer’s investment return', 'Setting the policy repo rate', 'Issuing shares on a stock exchange'], 0, 'KYC due diligence establishes and verifies identity, assesses relevant customer information, and supports ongoing monitoring under applicable rules.', 'KYC begins with identity verification and relationship due diligence.'],
  ['Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)', 'In the commonly described stages of money laundering, moving funds through complex transactions to obscure their origin is called:', ['Placement', 'Layering', 'Integration', 'Netting'], 1, 'Layering uses transactions and movements to make the source of illicit funds harder to trace. Placement introduces funds; integration reintroduces them as apparently legitimate.', 'Obscuring the trail is layering.'],
  ['Monetary Policy (Repo, Reverse Repo, CRR, SLR)', 'Which assets are generally used by a bank to meet its Statutory Liquidity Ratio requirement?', ['Specified liquid assets such as cash, gold or unencumbered approved securities held by the bank', 'Only a cash balance held with SEBI', 'Only unsecured customer loans', 'Only foreign currency held by depositors'], 0, 'SLR requires eligible banks to maintain a specified share of liabilities in prescribed liquid assets, such as cash, gold and unencumbered approved securities, subject to rules.', 'SLR assets are held by the bank; CRR cash is maintained with RBI.'],
  ['Budget & Economy', 'Why are Treasury Bills described as discount instruments?', ['They are issued below face value and redeemed at face value, with the difference representing return', 'They pay a fixed coupon every month', 'They are equity shares sold below book value', 'They are always issued at a premium and redeemed at a discount'], 0, 'Treasury Bills are short-term zero-coupon instruments generally issued at a discount and redeemed at face value.', 'The investor’s return is the discount to face value.'],
  ['Budget & Economy', 'Which statement best describes the balance of payments?', ['A systematic record of economic transactions between residents and the rest of the world over a period', 'A list of only a country’s cash notes in circulation', 'A register of domestic bank branches', 'A measure of government tax collections alone'], 0, 'The balance of payments records transactions between residents and non-residents, organized into accounts such as current and capital/financial accounts.', 'It records cross-border economic transactions, not only trade in goods.'],
  ['Budget & Economy', 'Which item is normally recorded in the current account of the balance of payments?', ['Exports and imports of goods and services, income and current transfers', 'Only purchases of domestic government bonds by residents', 'Only changes in commercial-bank reserve ratios', 'Only domestic cash withdrawals'], 0, 'The current account includes trade in goods and services, primary income and secondary income/current transfers.', 'Goods, services, income and current transfers belong to the current account.'],
  ['Budget & Economy', 'All else equal, a sustained increase in the general price level reduces the purchasing power of a fixed nominal amount. This describes the effect of:', ['Inflation', 'Deflation', 'Disintermediation', 'Capital formation'], 0, 'Inflation is a sustained increase in the general price level; with nominal income fixed, each unit of currency buys fewer goods and services.', 'Rising general prices reduce money’s purchasing power.'],
  ['Budget & Economy', 'Gross Domestic Product measures the market value of which output?', ['Final goods and services produced within an economy during a period', 'All intermediate inputs counted repeatedly', 'Only goods produced by government departments', 'All financial asset trades, including resale of existing shares'], 0, 'GDP measures the market value of final goods and services produced within a country’s domestic territory during a specified period, avoiding double counting of intermediate goods.', 'GDP focuses on final domestic production over a period.'],
]

const ENGLISH_QUESTIONS = [
  ['Error Spotting', 'Choose the correct completion: “The risk committee, along with two external advisers, _____ the revised controls each quarter.”', ['review', 'reviews', 'have reviewed', 'are reviewing'], 1, 'The grammatical subject is the singular noun “committee.” The phrase “along with two external advisers” does not change the subject’s number, so “reviews” is correct.', 'Ignore interrupting phrases when matching the verb to its subject.'],
  ['Sentence Improvement', 'Choose the correct sentence.', ['Hardly the audit had begun when the network failed.', 'Hardly had the audit begun than the network failed.', 'Hardly had the audit begun when the network failed.', 'Hardly did the audit begun when the network failed.'], 2, 'The correlative construction is “Hardly had ... when ...” and uses inversion after “Hardly.” The past participle “begun” follows “had.”', 'Use “Hardly had ... when ...” with subject-auxiliary inversion.'],
  ['Sentence Improvement', 'Choose the correct completion: “If the branch _____ the entries earlier, the discrepancy would have been detected before settlement.”', ['reconciled', 'would reconcile', 'had reconciled', 'has reconciled'], 2, 'This is a past unreal conditional: “If + past perfect” pairs with “would have + past participle.”', 'Third conditional: if + had done, would have done.'],
  ['Error Spotting', 'Choose the sentence with correct agreement for the singular subject “Each.”', ['Each of the regional offices have submitted its return.', 'Each of the regional offices has submitted its return.', 'Each regional offices has submitted their return.', 'Each of regional offices have submit its return.'], 1, '“Each” is singular and takes “has.” The phrase “of the regional offices” does not change the grammatical subject.', 'The head subject is “each,” which is singular.'],
  ['Sentence Improvement', 'Choose the correct completion: “No sooner had the payment file been validated _____ the settlement process began.”', ['when', 'then', 'than', 'while'], 2, 'The standard paired construction is “No sooner ... than.”', 'Pair “No sooner” with “than.”'],
  ['Error Spotting', 'Choose the sentence that follows formal subject–verb agreement.', ['The data from the three branches indicates a mismatch.', 'The data from the three branches indicate a mismatch.', 'The data from the three branches has indicate a mismatch.', 'The data from the three branches is indicating mismatch.'], 1, 'In formal examination usage, “data” is treated as a plural noun here and takes “indicate.”', 'Use plural agreement for “data” in formal test usage.'],
  ['Error Spotting', 'Choose the correct completion: “The number of unresolved claims _____ declined since the reconciliation began.”', ['have', 'are', 'has', 'were'], 2, '“The number” is singular and takes “has.” Do not confuse it with “a number of,” which takes a plural verb.', 'The head phrase “the number” is singular.'],
  ['Sentence Improvement', 'Which option correctly uses inversion after the introductory phrase “Not only”?', ['Not only the analyst identified the anomaly, but she also traced its source.', 'Not only did the analyst identify the anomaly, but she also traced its source.', 'Not only the analyst did identify the anomaly, but she traced also its source.', 'Not only did the analyst identified the anomaly, but she also traced its source.'], 1, 'When “Not only” begins the clause, inversion is used: “did the analyst identify.” The auxiliary “did” takes the base verb “identify.”', 'Fronted “Not only” triggers inversion and a base-form verb after did.'],
  ['Sentence Improvement', 'Choose the sentence with the clearest modifier attachment.', ['After reviewing the ledger, the discrepancy was clear to the auditor.', 'After reviewing the ledger, the auditor identified the discrepancy.', 'The discrepancy, after reviewing the ledger, was clear.', 'The ledger reviewed, the auditor found clearly the discrepancy.'], 1, 'The opening phrase “After reviewing the ledger” must modify the person who performed the review. Option B places “the auditor” directly after the phrase.', 'Place the actor immediately after an introductory participial phrase.'],
  ['Vocabulary (Synonyms)', 'In a credit assessment, “prudent” most nearly means:', ['Careful and sensible', 'Hasty and unverified', 'Unrelated to evidence', 'Needlessly elaborate'], 0, 'Prudent means acting with sound judgment and care, especially when considering risk.', 'In a risk context, prudent means judicious and careful.'],
  ['Vocabulary (Synonyms)', 'To “obviate” the need for a manual check means to:', ['Remove or make that need unnecessary', 'Delay it without explanation', 'Repeat it more frequently', 'Record it without reviewing'], 0, 'Obviate means to remove a need or difficulty, making it unnecessary.', 'Obviate means prevent the need for something.'],
  ['Vocabulary (Synonyms)', 'A “robust” control framework is best described as:', ['Resilient and effective under demanding conditions', 'Dependent on a single untested assumption', 'Impossible to audit', 'Designed only for temporary use'], 0, 'Robust describes something strong, resilient or effective under varied or demanding conditions.', 'A robust framework remains effective under stress.'],
  ['Vocabulary (Synonyms)', 'An “ambiguous” instruction is one that:', ['Can reasonably be interpreted in more than one way', 'Has been verified independently', 'Is stated with complete precision', 'Cannot be communicated in writing'], 0, 'Ambiguous means open to more than one interpretation or lacking clarity.', 'Ambiguity is uncertainty of meaning.'],
  ['Vocabulary (Antonyms)', 'Choose the antonym of “scarce.”', ['Plentiful', 'Limited', 'Insufficient', 'Rare'], 0, 'Scarce means insufficient or hard to find; plentiful is its opposite.', 'Choose the option expressing abundance.'],
  ['Fill in the Blanks', 'The revised procedure requires every branch to comply _____ the same verification standard.', ['to', 'with', 'at', 'for'], 1, 'The verb “comply” is followed by the preposition “with”: comply with a rule or standard.', 'The standard collocation is “comply with.”'],
  ['Fill in the Blanks', 'The auditor raised a concern _____ the timing of the adjustment, not its arithmetic.', ['regarding', 'despite', 'unless', 'whereas'], 0, '“Regarding” means concerning and correctly introduces the subject of the concern.', 'Use a preposition meaning “concerning.”'],
  ['Error Spotting', 'Choose the sentence that correctly applies proximity agreement with “neither...nor.”', ['Neither the revised schedule nor the branch managers was available.', 'Neither the revised schedule nor the branch managers were available.', 'Neither the revised schedule or the branch managers were available.', 'Neither the revised schedule nor the branch managers is available yesterday.'], 1, 'With “neither...nor,” the verb agrees with the nearer subject in standard test usage. “Branch managers” is plural, so “were” is correct.', 'With neither/nor, check agreement with the nearer subject.'],
  ['Error Spotting', 'Choose the correct completion: “One of the analysts who _____ the exception reports is joining the review.”', ['prepares', 'prepare', 'has prepared', 'is preparing'], 1, 'The relative pronoun “who” refers to “analysts,” plural, so the relative clause takes “prepare.”', 'The antecedent of “who” is plural “analysts.”'],
  ['Para Jumbles', 'Arrange the ideas into a coherent sequence: (P) The exception is then assigned to an officer. (Q) A reconciliation system first compares the two records. (R) Any unmatched entry is flagged for review. (S) The officer records the resolution and its evidence.', ['Q–R–P–S', 'R–Q–S–P', 'P–S–Q–R', 'Q–P–R–S'], 0, 'The process begins with comparison (Q), flags a mismatch (R), assigns it (P), and records its resolution (S).', 'Follow the operational sequence from detection to documented resolution.'],
  ['Reading Comprehension', 'A report says an automated review reduced average processing time, but complex cases still required human approval. Which conclusion is supported?', ['Automation shortened average processing without eliminating human review for complex cases', 'Every case was approved automatically', 'Human approval caused the average time to fall', 'Complex cases were removed from the process'], 0, 'The statement explicitly reports a lower average and continued human approval for complex cases. It does not claim that every case was automated.', 'Preserve both the reported improvement and the stated exception.'],
  ['Fill in the Blanks', 'The revised control is effective _____ each branch records the approval before releasing funds.', ['provided that', 'even though', 'in contrast to', 'rather than'], 0, '“Provided that” introduces the condition required for the control to be effective.', 'Look for the conditional connector.'],
  ['Phrasal Verbs', 'In the sentence “The committee will carry out a second review,” “carry out” means:', ['Conduct or perform', 'Postpone indefinitely', 'Write down from memory', 'Withdraw from consideration'], 0, '“Carry out” means to conduct, perform or execute a task.', 'Replace the phrasal verb with “perform.”'],
  ['Vocabulary (Idioms & Phrases)', 'If two departments are “on the same page,” they:', ['Share an understanding or agreement', 'Are reading the identical printed page', 'Have completed separate audits', 'Are unable to communicate'], 0, 'The idiom means that people share the same understanding, plan or position.', 'Interpret the phrase figuratively as shared understanding.'],
  ['Word Swap', 'Choose the correct word: “The clear explanation was a welcome _____ to the detailed report.”', ['complement', 'compliment', 'complementary', 'complimentary'], 0, '“Complement” is something that completes or improves another thing. “Compliment” is an expression of praise.', 'A report’s helpful addition is a complement.'],
  ['Spelling Check', 'Choose the correctly spelled word.', ['Accommodate', 'Acommodate', 'Accomodate', 'Acomodate'], 0, '“Accommodate” has a double c and a double m.', 'Remember: accommodate contains two c’s and two m’s.'],
  ['Fill in the Blanks', 'The audit trail was retained _____ the team could reconstruct the transaction sequence after the outage.', ['so that', 'whereas', 'even if', 'rather than'], 0, '“So that” introduces the purpose for retaining the audit trail: enabling reconstruction of the transaction sequence.', 'Choose the connector that expresses purpose.'],
]

function makeChoiceTexts(answer, offsets, suffix = '') {
  return offsets.map(offset => `${Number((answer + offset).toFixed(1))}${suffix}`)
}

function makeDIQuestions() {
  const datasets = [
    { name: 'Metro, Coastal and Valley branches', rows: [['Metro', 200, 75, 250, 80], ['Coastal', 300, 70, 360, 75], ['Valley', 250, 80, 300, 80]] },
    { name: 'Central, River and Hill branches', rows: [['Central', 320, 75, 400, 80], ['River', 240, 80, 300, 75], ['Hill', 180, 70, 240, 75]] },
    { name: 'Harbour, Garden and Ridge branches', rows: [['Harbour', 280, 75, 350, 80], ['Garden', 220, 80, 275, 80], ['Ridge', 200, 70, 250, 76]] },
    { name: 'Capital, Market and Lake branches', rows: [['Capital', 400, 70, 450, 80], ['Market', 300, 80, 360, 75], ['Lake', 250, 72, 300, 80]] },
    { name: 'Eastern, Western and Southern branches', rows: [['Eastern', 260, 80, 320, 75], ['Western', 240, 75, 300, 80], ['Southern', 180, 70, 240, 75]] },
  ]
  const generated = []
  const formatPct = value => `${value.toFixed(1)}%`
  const formatCrore = value => `₹${Number(value.toFixed(1))} crore`
  const choiceTexts = (answer, offsets, formatter) => offsets.map(offset => formatter(answer + offset))
  const insertCorrect = (distractors, answer, index) => {
    const choices = [...distractors]
    choices.splice(index, 0, answer)
    return choices.map((text, optionIndex) => ({ id: String.fromCharCode(97 + optionIndex), text }))
  }

  datasets.forEach((dataset, datasetIndex) => {
    const rows = dataset.rows.map(([name, q1Deposits, q1Rate, q2Deposits, q2Rate]) => ({
      name, q1Deposits, q1Advances: q1Deposits * q1Rate / 100,
      q2Deposits, q2Advances: q2Deposits * q2Rate / 100,
    }))
    const q1Deposits = rows.reduce((sum, row) => sum + row.q1Deposits, 0)
    const q2Deposits = rows.reduce((sum, row) => sum + row.q2Deposits, 0)
    const q1Advances = rows.reduce((sum, row) => sum + row.q1Advances, 0)
    const q2Advances = rows.reduce((sum, row) => sum + row.q2Advances, 0)
    const q1Unused = q1Deposits - q1Advances
    const q2Unused = q2Deposits - q2Advances
    const q1Rate = dataset.rows.map(row => `${row[0]} deposits ${row[1]}, advances ${row[2]}%`)
    const q2Rate = dataset.rows.map(row => `${row[0]} deposits ${row[3]}, advances ${row[4]}%`)
    const stimulus = `Three branches reported deposits and advances (₹ crore). Q1: ${q1Rate.join('; ')}. Q2: ${q2Rate.join('; ')}.`
    const answerIndex = datasetIndex % 4
    const definitions = [
      {
        topic: 'Data Interpretation (Table)',
        question: `By what percentage did combined advances for ${dataset.name} increase from Q1 to Q2, approximately?`,
        answer: (q2Advances - q1Advances) / q1Advances * 100,
        formatter: formatPct,
        offsets: [-4.7, -2.3, 2.6, 4.1],
        solution: `Q1 advances total ${q1Advances} crore; Q2 advances total ${q2Advances} crore. Growth = (${q2Advances} − ${q1Advances}) / ${q1Advances} × 100 = ${formatPct((q2Advances - q1Advances) / q1Advances * 100)}.`,
        shortcut: 'Calculate both weighted totals before finding growth; do not average branch percentages.',
      },
      {
        topic: 'Data Interpretation (Table)',
        question: `What percentage of Q2 deposits was advanced across ${dataset.name}, approximately?`,
        answer: q2Advances / q2Deposits * 100,
        formatter: formatPct,
        offsets: [-5.1, -2.4, 2.8, 4.6],
        solution: `Q2 advances total ${q2Advances} crore and Q2 deposits total ${q2Deposits} crore. The share is ${q2Advances} / ${q2Deposits} × 100 = ${formatPct(q2Advances / q2Deposits * 100)}.`,
        shortcut: 'Use total advances divided by total deposits for a weighted portfolio percentage.',
      },
      {
        topic: 'Data Interpretation (Bar)',
        question: `Which branch in ${dataset.name} had the greatest absolute increase in advances from Q1 to Q2?`,
        branchQuestion: true,
        solution: null,
        shortcut: 'Compute each branch’s advance amount in both quarters, then compare the differences.',
      },
      {
        topic: 'Data Interpretation (Caselet)',
        question: `What was the absolute change from Q1 to Q2 in deposits not advanced across ${dataset.name}?`,
        answer: Math.abs(q2Unused - q1Unused),
        formatter: formatCrore,
        offsets: [-18, -9, 12, 21],
        solution: `Q1 deposits not advanced = ${q1Deposits} − ${q1Advances} = ${q1Unused} crore. Q2 = ${q2Deposits} − ${q2Advances} = ${q2Unused} crore. The absolute change is ${formatCrore(Math.abs(q2Unused - q1Unused))} (${q2Unused >= q1Unused ? 'an increase' : 'a decrease'}).`,
        shortcut: 'Subtract advances from deposits in each period, then compare the two balances.',
      },
      {
        topic: 'Data Interpretation (Table)',
        question: `By how much did average branch advances change from Q1 to Q2 for ${dataset.name}?`,
        answer: (q2Advances - q1Advances) / rows.length,
        formatter: formatCrore,
        offsets: [-12, -5, 6, 13],
        solution: `The combined advance change is ${q2Advances} − ${q1Advances} = ${q2Advances - q1Advances} crore. Divide by ${rows.length} branches: average change = ${(q2Advances - q1Advances)} / ${rows.length} = ${formatCrore((q2Advances - q1Advances) / rows.length)}.`,
        shortcut: 'Because the same number of branches is compared, divide the change in totals by three.',
      },
    ]

    definitions.forEach((definition, questionIndex) => {
      let options
      let correctAnswer
      let solution = definition.solution
      if (definition.branchQuestion) {
        const changes = rows.map(row => ({ name: row.name, amount: row.q2Advances - row.q1Advances }))
        const correct = changes.reduce((best, row) => row.amount > best.amount ? row : best)
        const wrongChoices = changes.filter(row => row.name !== correct.name).map(row => `${row.name}, by ${formatCrore(row.amount)}`)
        wrongChoices.push('All branches increased by the same amount')
        options = insertCorrect(wrongChoices.slice(0, 3), `${correct.name}, by ${formatCrore(correct.amount)}`, answerIndex)
        correctAnswer = String.fromCharCode(97 + answerIndex)
        solution = `${changes.map(row => `${row.name}: ${row.q2Advances} − ${row.q1Advances} = ${formatCrore(row.amount)}`).join('; ')}. ${correct.name} has the greatest increase.`
      } else {
        const offsets = definition.offsets.filter(offset => Math.abs(offset) > 0)
        const correctText = definition.formatter(definition.answer)
        const distractors = choiceTexts(definition.answer, offsets.slice(0, 3), definition.formatter)
        options = insertCorrect(distractors, correctText, answerIndex)
        correctAnswer = String.fromCharCode(97 + answerIndex)
      }
      generated.push({
        id: `mains-di-set-${datasetIndex + 1}-${questionIndex + 1}`,
        examSection: 'data-analysis',
        section: 'Quantitative Aptitude',
        topic: definition.topic,
        difficulty: 'Hard',
        stimulus,
        question: definition.question,
        options,
        correctAnswer,
        solution,
        shortcut: definition.shortcut,
        expectedTime: 75 + questionIndex * 5,
        tags: ['multi-step DI', 'data set', `set ${datasetIndex + 1}`],
      })
    })
  })
  return generated
}

const reasoningComputer = makeQuestions('reasoning-computer', 'Computer Awareness', COMPUTER_QUESTIONS, 'mains-computer-extra')
const generalAwareness = makeQuestions('general-awareness', 'General & Financial Awareness', AWARENESS_QUESTIONS, 'mains-awareness-extra')
const english = makeQuestions('english', 'English Language', ENGLISH_QUESTIONS, 'mains-english-extra')
const dataAnalysis = makeDIQuestions()

export const GENERATED_MAINS_QUESTIONS = [...reasoningComputer, ...generalAwareness, ...english, ...dataAnalysis]