# Awesome Venezuela 🇻🇪

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="BANNER_AV_DARK.svg">
    <img src="BANNER_AV.png" alt="Awesome Venezuela" width="400">
  </picture>
</p>

<p align="center">
  <a href="https://awesome.re">
    <img src="https://awesome.re/badge.svg" alt="Awesome">
  </a>
  <a href="https://creativecommons.org/publicdomain/zero/1.0/">
    <img src="https://img.shields.io/badge/License-CC0_1.0-lightgrey.svg" alt="License: CC0-1.0">
  </a>
</p>

<p align="center">
  <a href="https://awesome-venezuela.carlosblog.com">
    <img src="https://img.shields.io/badge/Interactive-Showcase-0F47AF?style=for-the-badge" alt="Interactive Showcase">
  </a>
  <a href="README.es.md">
    <img src="https://img.shields.io/badge/Leer%20en-Español-eedd00?style=for-the-badge&logo=google-translate&logoColor=black" alt="Leer en Español">
  </a>
</p>

A collection of open-source projects built by developers from Venezuela. This is a showcase of the talent and interesting work coming out of the Venezuelan dev community across different fields.

## Contents

- [Systems & Runtimes](#systems--runtimes)
- [P2P & Finance](#p2p--finance)
- [DevOps & Tools](#devops--tools)
- [Web & Libraries](#web--libraries)
- [Mobile Apps](#mobile-apps)
- [OSINT & Social](#osint--social)
- [Suggested Repositories & Resources](#suggested-repositories--resources)
- [Content Creators](#content-creators)
- [Legacy & Inactive Projects](#legacy--inactive-projects)

## Systems & Runtimes

### [MicroCoreOS](https://github.com/theanibalos/MicroCoreOS)
**Creator:** [theanibalos](https://github.com/theanibalos)

Built for AI-assisted development, this microkernel uses a strict "one file, one feature" approach. It generates a live system manifest called `AI_CONTEXT.md` on boot, giving AI agents exactly the context they need to build new features without breaking the architecture.

### [Nodepp](https://github.com/NodeppOfficial/nodepp)
**Creator:** [EDBCREPO](https://github.com/EDBCREPO)

This C++ runtime lets you write asynchronous code that runs anywhere from a tiny microcontroller to a cloud server. It bypasses virtual machines and garbage collectors to talk directly to the hardware, which keeps resource usage incredibly low.

## P2P & Finance

### [Chitty BCV API](https://github.com/chitty400/chitty-bcv-api)
**Creator:** [chitty400](https://github.com/chitty400)

A public API that provides INPC (CPI) data beyond just the daily BCV rate. It is the only known API that delivers inflation figures. It updates in the early morning hours, ensuring accuracy even if the BCV publishes tomorrow's rate at 4 PM and subsequently modifies it at 6 PM.

### [LatinChain Platform](https://github.com/pi-apps/LatinChain)
**Creator:** [rockcesar](https://github.com/rockcesar)

This blockchain application enables Pioneers to play games, using the authentication and payment functionalities of the Pi SDK. One of the 2021 Pi Hackathon winners.

### [LNp2pBot](https://github.com/lnp2pBot/bot)
**Creator:** [grunch](https://github.com/grunch)

This Telegram bot handles peer-to-peer Bitcoin trades using the Lightning Network without ever touching your funds. It uses "hold invoices" as a trustless escrow, meaning trades only settle when both sides confirm the fiat payment.

### [Mostro](https://github.com/MostroP2P/mostro)
**Creator:** [grunch](https://github.com/grunch)

Mostro runs a decentralized P2P exchange on top of the Lightning Network and Nostr. It focuses on censorship resistance and privacy, enabling KYC-free trading with a built-in dispute system that works without a central authority.

### [usaprais](https://github.com/platanus-hack/platanus-hack-26-ve-team-10)
**Creator:** [Pleo2](https://github.com/Pleo2), [enriqueuz](https://github.com/enriqueuz), [roybertparada](https://github.com/roybertparada), [diegogallovich](https://github.com/diegogallovich), [colarussozz](https://github.com/colarussozz)

Price comparison for Venezuela ([usaprais.com](https://usaprais.com)). It searches the main sales channels for a product and shows where it's cheapest, sorted by USD price, with the original price, the exchange rate used and a merchant trust score. Its assistant, Prais, works on the web, on WhatsApp and as an MCP server for ChatGPT and Claude.

## DevOps & Tools

### [Anylinux-AppImages](https://github.com/pkgforge-dev/Anylinux-AppImages)
**Creator:** [Samueru-sama](https://github.com/Samueru-sama)

These AppImages are designed to run on virtually any Linux distro, even ancient ones. Each image bundles all necessary dependencies and uses a smart fallback system to ensure software keeps working regardless of the host setup.

### [AppJail](https://github.com/DtxdF/AppJail)
**Creator:** [DtxdF](https://github.com/DtxdF)

Manage FreeBSD jails as easily as modern containers with this orchestration framework. It automates complex networking and deployment tasks through a modular setup that doesn't mess with your host's core configuration.

### [TatSu](https://github.com/neogeny/TatSu)
**Creator:** [apalala](https://github.com/apalala)

A PEG parser generator that converts EBNF grammars into executable Python code. Unlike other systems, it can handle rules that reference themselves directly without infinite loops, and it builds clean Abstract Syntax Trees (ASTs) for analyzing complex data.

## Web & Libraries

### [remix-auth-auth0](https://github.com/danestves/remix-auth-auth0)
**Creator:** [danestves](https://github.com/danestves)

This plugin adds Auth0 support to Remix apps by handling the entire OAuth2 cycle. It gives you full control over tokens and session cookies, making it easier to drop enterprise-level security into your web projects.

### [RIF-PHP](https://github.com/3rn3st0/rif-php)
**Creator:** [3rn3st0](https://github.com/3rn3st0)

A professional PHP library to validate, format and generate RIF (Tax Information Registry) numbers from Venezuela. In this project, all documentation is in Spanish.

### [User Auditable for Laravel](https://github.com/3rn3st0/user-auditable-for-laravel)
**Creator:** [3rn3st0](https://github.com/3rn3st0)

A Laravel package that provides user auditing capabilities for your database tables and Eloquent models. Easily track which users create, update, and delete records in your application.

### [heatmap-dot-go](https://github.com/galindocode/heatmap-dot-go)
**Creator:** [galindocode](https://github.com/galindocode)

A Go library for generating heatmap visualizations. Create standalone heatmaps or overlay them on existing images, with a smooth Gaussian mode that blends heat like a thermal camera.

## Mobile Apps

### [BoomingMusic](https://github.com/mardous/BoomingMusic)
**Creator:** [mardous](https://github.com/mardous)

A clean, fast, and feature-rich music player for Android with a modern Material You design. It offers support for word-by-word synchronized lyrics (TTML/LRC), a 15-band equalizer with AutoEq profiles, and native Android Auto integration.

## OSINT & Social

### [OSINT-D2](https://github.com/Doble-2/osint-d2)
**Creator:** [Doble-2](https://github.com/Doble-2)

Sweep through usernames and emails across dozens of sources with this intelligence tool. It uses an asynchronous pipeline and AI to turn raw data into structured profiles, which you can then export as polished PDF or HTML reports.

## Suggested Repositories & Resources

### [Venezuela Juega](https://github.com/aesthezel/venezuela-juega)
**Website:** [venezuelajuega.com](https://venezuelajuega.com) | **Creator:** [aesthezel](https://github.com/aesthezel)

An open-source historical archive documenting the Venezuelan video game industry from 1983 to the present. Built on five years of deep research, the project is nonprofit and released under a public domain philosophy.

## Content Creators

### [AnibalOS](https://www.youtube.com/@AnibalOS/)
Technical demonstrations of homelab, self-hosting, Linux, and automation.

### [César OpenSource Expert (rockcesar)](https://www.youtube.com/@rockcesar85/)
Open-source, IRL, and more. 2021 Pi Hackathon winner.

### [Daniela Barazarte (Ingeniela)](https://www.youtube.com/@ingeniela/)
Software engineering and technology education. Co-founder of Innovamente.

### [DaveOps](https://www.youtube.com/@DaveOps/)
Technical documentation and tutorials regarding DevOps, Cloud, and infrastructure.

## Legacy & Inactive Projects

These projects are either archived, inactive, or considered legacy.

| Project | Creator | Description | Last Activity |
| :--- | :--- | :--- | :--- |
| [Doom Nvim](https://github.com/doom-neovim/doom-nvim) | [NTBBloodbath](https://github.com/NTBBloodbath) | Modular configuration framework for Neovim. Currently undergoing a major refactor and rewrite. | 3 years ago |
| [ForthOS](https://github.com/jdinunzio/forthos) | [jdinunzio](https://github.com/jdinunzio) | Experimental x86 operating system and Forth interpreter built from the ground up. | 17 years ago |
| [Hunter](https://github.com/milmazz/hunter) | [milmazz](https://github.com/milmazz) | Elixir client library for Mastodon and GNU social-compatible platforms. | 4 years ago |
| [Turpial](https://github.com/satanas/Turpial) | [satanas](https://github.com/satanas) | Lightweight microblogging client with Gtk, Qt, and CLI interfaces. | 10 years ago |

## Contributing

Please read the [Contributing Guidelines](CONTRIBUTING.md) for details on how to add your project to this list and the criteria that apply. By participating, you also agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

Thank you for helping to showcase Venezuelan talent!
