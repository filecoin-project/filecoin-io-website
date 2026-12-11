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

The Filecoin network is accelerating its transition to quantum-safe security in 2027, building on work that core developers began in June 2026. We will share a roadmap for the phased migration in January 2027. Recent advisories from the NSA and other national security agencies have reinforced the urgency of this work, citing advances in quantum computing and AI-assisted cryptanalysis.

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
| **Peer-to-peer networking** | libp2p with X25519 and Ed25519. | Lotus and Forest already support hybrid ML-KEM key exchange on QUIC and TLS. A hybrid Noise handshake and post-quantum peer IDs are progressing through the libp2p specification process. |
| **Leader election** | BLS signatures used as a verifiable random function. | Introduce a hash-based election ticket, currently in prototype. |
| **Randomness beacon** | drand BLS threshold signatures. | Transition Filecoin to a post-quantum randomness source. Options include a Filecoin-native hash-based beacon, currently in prototype, or adopting an alternative randomness source. |
| **Storage proofs (PoRep, WindowPoSt, WinningPoSt)** | Groth16 zk-SNARKs over BLS12-381. | Transition to hash-based proof systems of the kind used in STARKs. Several systems are under evaluation, including SumCheck + WHIR constructions. |
| **Data commitments (CommP, CommD), Merkle trees, PDP** | Hash functions (SHA-256, Poseidon). | Already hash-based. New proof versions can adopt alternative hash functions if needed. |
