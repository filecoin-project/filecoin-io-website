---
author: ""
categories:
  - updates
date: "2026-12-11T13:00:00Z"
dim_image: false
double_column_inverted: false
double_column_mode: false
excerpt: The Filecoin network is accelerating its transition to quantum-safe security in 2027, with a roadmap for the phased migration coming in January.
image:
  alt: A glowing copper quantum-computer core in a glass cylinder on a control console, inside a futuristic space station with Earth and stars visible through a round window.
  url: /uploads/filecoin-quantum-safety.webp
main_feature_inverted: false
related_article_1: ""
related_article_2: ""
related_article_3: ""
share_image: /uploads/filecoin-quantum-safety.webp
title: "Filecoin’s Plan for Quantum Safety"
_template: blog_detail
---

The Filecoin network is accelerating its transition to quantum-safe security in 2027, building on work that core developers began in June 2026. We will share a roadmap for the phased migration in January 2027. Recent advisories from the [NSA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) and other national security agencies have reinforced the urgency of this work, citing advances in quantum computing and AI-assisted cryptanalysis.

Over the past six months, Filecoin researchers and engineers have assessed and prioritized addressing quantum-vulnerable cryptography across the stack, introduced post-quantum protections for network communications, designed solutions to protect holders’ assets, and developed prototypes for quantum-resistant storage proofs and block production.

There is no known practical quantum attack against Filecoin today, and you don’t need to take any immediate action. Replacing the cryptography underpinning a live, decentralized network takes time, and we are acting now to complete the transition well before it matters.

This post explains what quantum-safe readiness means for Filecoin, the three workstreams that will get us there (accounts, block production & randomness, and storage proofs), and where each stands today. Filecoin Improvement Proposals (FIP) discussions are already inflight scoping the detailed roadmap to each.

## What post-quantum readiness means for Filecoin

Most of the internet's security relies on public-key cryptography such as RSA and elliptic curves, including online banking, the secure connection in your browser, messaging apps, and government systems. These encryption schemes are vulnerable to a large enough quantum computer. While no such machine exists yet, estimates of timelines and cost to reach this breakthrough have dropped sharply. There is also growing concern that AI-driven research could find weaknesses that don't need a quantum computer at all. That's why governments and major tech companies are motivating a faster migration to post-quantum cryptography, which NIST standardized in 2024.

Blockchains face the same problem, and Filecoin is no exception. The fix is the same everywhere: switch to post-quantum cryptography and run it alongside the current schemes during the changeover.

What makes Filecoin's transition different is that it goes beyond securing financial assets and blockchain transactions. It also has to meet the unique cryptographic needs of a global, verifiable data storage network.

Filecoin is post-quantum ready when no part of the network depends on cryptography a quantum computer could break. In practice, that means:

- Holders can secure their assets using robust post-quantum cryptography.
- Storage providers prove they store data using proofs that rely only on hash functions.
- Block production and network randomness no longer depend on elliptic curves.
- Data stays addressed by hashes, and connections between nodes use post-quantum key exchange.

## The transition to quantum-safe Filecoin

Filecoin commits to being fully quantum safe by the end of 2027. We plan to publish the full roadmap in January specifying target milestones and will focus on delivering across three phases:

**Phase 1: Post-quantum accounts and signatures · Early 2027**

In early Q1 (without requiring a network upgrade), we plan to publish quantum-resistant checkpoints of finalized blocks and offer an opt-in FEVM vault. The full phase 1 upgrade plan includes post-quantum accounts, a signature verification precompile for contracts and smart wallets, post-quantum block signatures alongside BLS, and a key upgrade path for storage providers. We also plan to start running the hash-based election ticket and randomness beacon in shadow mode on mainnet.

**Phase 2: Hash-based consensus and storage proofs · Late 2027**

Once testing supports the transition, we plan to switch to hash-based leader election and a post-quantum randomness source. Filecoin researchers are developing hash-based storage proofs, with plans to introduce them for new sectors through existing proof versioning as they become ready.

**Phase 3: Legacy signature retirement · End of 2027**

We plan to retire legacy signature schemes and key types once a safe migration path is in place. One option under evaluation uses a quantum-safe zero-knowledge proof to let holders show they know the seed used to derive their classical keys. The retirement policy will address dormant and unmigrated accounts.

## Progress to date

Since June 2026, Filecoin core developers and researchers have:

- Mapped every use of quantum-vulnerable cryptography in Lotus, Forest, builtin-actors, the FVM, drand and libp2p, and ranked each for migration. Lotus’s QUIC and TLS connections already use hybrid post-quantum key exchange.
- Outlined the requirements for post-quantum accounts and are evaluating how larger signatures at the proposed security level could affect message size limits, block budgets and gas pricing, including the implications for wallets and users.
- Specified an opt-in FEVM vault that guards funds with both a classical signature and an ML-DSA signature, designed to work without a network upgrade. The vault stores only a hash of the holder’s post-quantum key, and the key can be rotated without changing the vault’s address.
- Begun extending ecosystem security monitoring to identify and track cryptographic dependencies across deployed FEVM contracts, associated asset exposure, and anomalous on-chain activity.
- Built hash-based prototypes for leader election, a randomness beacon and storage proofs.

## Technical transition approach

### Cryptographic foundations and migration strategy

The following table lists Filecoin’s current cryptographic building blocks, how they are used, and the planned migration strategy.

| Component | Current cryptography | Migration strategy |
| --- | --- | --- |
| **Accounts (f1, f3, f410)** | secp256k1 (f1 addresses), BLS12-381 (f3 addresses), and Ethereum-style secp256k1 for FEVM (f4 addresses). | Introduce new accounts that pair classical and post-quantum signatures (e.g. ML-DSA). To keep blocks compact, evaluate aggregation costs for hash-based leanSPHINCS and NIST-standardized options. An opt-in FEVM vault will allow holders to protect funds before the network upgrade. |
| **Smart contracts (FEVM)** | ecrecover, P-256 verification for passkeys (FIP-0113), and BN254 and BLS12-381 pairing precompiles (FIP-0105) for on-chain signature and proof verification. | Introduce a precompile for cost-efficient verification of post-quantum signatures (e.g. ML-DSA) by contracts and smart wallets. Contracts that rely on BN254 or BLS12-381 pairings will need hash-based replacements, with migration guidance provided in the roadmap. |
| **Block signatures** | BLS signatures from storage provider worker keys. | Introduce block signatures that combine BLS with a post-quantum scheme, alongside a key upgrade path for storage providers. Hash-based and lattice-based schemes, such as ML-DSA, are currently under evaluation. |
| **Chain history** | BLS-signed blocks. | Publish checkpoints of finalized chain history that nodes can verify without relying on elliptic-curve cryptography. |
| **Peer-to-peer networking** | libp2p with X25519 and Ed25519. | Lotus and Forest already support hybrid ML-KEM key exchange on QUIC and TLS. A hybrid Noise handshake and post-quantum peer IDs are progressing through the [libp2p specification](https://github.com/libp2p/specs/pull/727) process. |
| **Leader election** | BLS signatures used as a verifiable random function. | Introduce a hash-based election ticket, currently in prototype. |
| **Randomness beacon** | drand BLS threshold signatures. | Transition Filecoin to a post-quantum randomness source. Options include a Filecoin-native hash-based beacon, currently in prototype, or adopting an alternative randomness source. |
| **Storage proofs (PoRep, WindowPoSt, WinningPoSt)** | Groth16 zk-SNARKs over BLS12-381. | Transition to hash-based proof systems of the kind used in STARKs. Several systems are under evaluation, including SumCheck + WHIR constructions. |
| **Data commitments (CommP, CommD), Merkle trees, PDP** | Hash functions (SHA-256, Poseidon). | Already hash-based. New proof versions can adopt alternative hash functions if needed. |

### Post-quantum cryptographic designs

**Industry context:** In August 2024, NIST finalized its first post-quantum standards: ML-KEM (FIPS 203) for key exchange, and ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) for digital signatures. NIST’s transition plan (IR 8547) would disallow elliptic-curve signatures after 2035. We are also evaluating hash-based signatures, including SLH-DSA and the schemes Ethereum Foundation is developing, such as LeanXMSS. They rely only on hash functions, and some are designed to be aggregated with STARK proofs.

**Signatures:** Evaluating ML-DSA-65 (FIPS 204) and hash-based SLH-DSA (FIPS 205) for accounts, smart contracts and blocks. SNARK aggregation costs and whether to support multiple address types are open questions. A quantum-resistant, zero-knowledge-based migration path from key seeds will allow legacy accounts to migrate to quantum-safe keys even after legacy signatures are disabled.

**Peer-to-peer communication:** Hybrid X25519 + ML-KEM-768 (FIPS 203) between nodes. Lotus already supports it on QUIC and TLS connections with up-to-date peers, which protects that traffic from anyone who records it now to decrypt later. A hybrid version of libp2p’s Noise handshake, the default for TCP, has been proposed in the [libp2p spec](https://github.com/libp2p/specs/pull/727).

**Hashing:** Filecoin uses BLAKE2b-256 for chain CIDs and truncated SHA-256 for piece and unsealed sector commitments (CommP and CommD). These are all considered quantum safe today. New proof versions can use a different hash if needed.

**Storage proofs:** Transparent hash-based proofs of the kind used in STARKs. They need no trusted setup and no elliptic curves, pairings or lattices. The only cryptographic primitive is a hash function.

**Leader election and randomness:** Hash-based designs, in prototype. Each block producer commits in advance to a secret for every epoch. A winning ticket carries a short proof that anyone can check with a few hashes. For randomness, the leading option is a Filecoin-native hash-chain beacon that combines SHAKE256 and SHA-256, now in prototype. Adopting an alternative post-quantum randomness source is also under consideration.

**Client-side encryption:** Filecoin stores what clients send and doesn’t encrypt it. Tools that encrypt before upload should use AES-256 and wrap keys with hybrid ML-KEM.

Most of the migration is standard. Two areas, leader election and storage proofs, contain challenges unique to Filecoin that require a more intentional design process. Today, they rely on properties of BLS and pairings: combining many signatures into one, using signatures as a source of randomness, and keeping proofs small. For these, we are building hash-based alternatives. Ethereum is aggregating hash-based validator signatures with STARK proofs, and we are evaluating that approach for Filecoin. Storage proofs at Filecoin’s scale are specific to Filecoin, so Filecoin researchers are leading that part.

### Principles guiding the transition

**Hardened dependencies.** Prioritize well-established, well-maintained and standardized cryptographic algorithms and dependencies where they meet Filecoin’s requirements, including quantum-safe hash functions and NIST-standardized algorithms.

**Proof agility.** Maintain versioned proof types (already standard) so that new sectors can adopt new proof systems as soon as they are ready.

**Cryptographic adaptability.** Use new account types and versioned proofs to enable adoption of stronger parameters or alternative cryptographic schemes through standard network upgrades as security guidance evolves.

**Phased adoption.** Enable users and operators to adopt post-quantum keys before migration becomes mandatory, with ample notice ahead of any deadlines.

**No user left behind.** Ensure the migration includes a path for funds and storage providers that have not yet transitioned. Define when legacy account types will be retired and how funds in dormant or unmigrated accounts will be protected if a practical quantum attack becomes possible.

## How the Filecoin ecosystem will deliver the transition

The **Filecoin Post-Quantum Migration Team** is leading this transition, bringing together researchers and engineers from FilOz, ChainSafe (Forest), the drand team, Filecoin Foundation and other expert contributors from across the ecosystem.

The Migration Team’s role is to:

- Coordinate strategy and research on post-quantum signatures, consensus, randomness and proof systems.
- Draft and review the Filecoin Improvement Proposals (FIPs) needed for the migration.
- Plan and coordinate extensive testing across Filecoin implementations, including shared test vectors, mixed-client devnets, and network-upgrade tests.
- Work with wallet providers, exchanges, custodians, storage providers and FEVM developers on rollout.
- Track developments in quantum computing and cryptanalysis, and adjust timelines as needed.
- Coordinate with other ecosystems so that cross-chain infrastructure (bridges, FEVM tooling, stablecoins such as USDFC) stays compatible.
- Coordinate continuous cryptographic exposure assessment, security monitoring, interim mitigations, incident response readiness, and security assurance throughout the migration.

Each upgrade will go through an independent cryptographic review before it completes the FIP governance process and will be reviewed again during implementation. If standards guidance changes or new cryptanalysis turns up, we will update the plan. Public goods funding will be available for post-quantum research, implementation, audits and tooling.

## What this means for you

**FIL holders:** No action is required today. Before post-quantum accounts become available, holders who want extra protection can keep funds in a Safe smart wallet and replace its signer with a fresh key in the same transaction each time they spend. More guidance on account migration will be communicated during phase one.

**Storage providers:** No action is required today. Expect to migrate owner and worker keys in Phase 1 and adopt new proof types in Phase 2. Both transitions will come with advance notice. A design goal for the new proofs is to keep costs comparable to current levels.

**Storage clients:** Encrypt sensitive data before uploading it, as you would with any public storage system. AES-256 is considered safe against quantum attacks. If keys are transmitted over a network, use hybrid ML-KEM key exchange.

**FEVM developers:** Avoid hard-coding signature sizes or types. An ML-DSA-65 signature is 3,309 bytes and its public key is 1,952 bytes. If a contract will hold funds for years, make its signature verification upgradeable so it can transition away from ecrecover and P-256.

**Exchanges, custodians and wallet providers:** Contact the Post-Quantum Migration Team by joining the #fil-implementers Slack channel. Early support will enable holders to migrate as soon as post-quantum accounts become available. Hardware wallets will also need to support ML-DSA.

**Everyone:** We will publish official migration guidance on [filecoin.io/blog](https://filecoin.io/blog) first. No legitimate migration will require you to share your seed phrase or send funds to an address provided through an unsolicited message.

## Get involved

Follow progress on the Filecoin blog, join the Filecoin Post Quantum Computing Transition FIP discussion on GitHub, or contact the migration team in the #fil-implementers Slack channel.

- Filecoin blog: [https://filecoin.io/blog](https://filecoin.io/blog)
- Filecoin Post Quantum Computing Transition discussion: [https://github.com/filecoin-project/FIPs/discussions/1331](https://github.com/filecoin-project/FIPs/discussions/1331)
- #fil-implementers Slack channel: [https://filecoinproject.slack.com/archives/C05P37R9KQD](https://filecoinproject.slack.com/archives/C05P37R9KQD)
