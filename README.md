<!-- Improved compatibility of back to top link: See: https://github.com/othneildrew/Best-README-Template/pull/73 -->
<a name="readme-top"></a>

<!-- PROJECT SHIELDS -->
<!--
*** I'm using markdown shields for badges.
*** For more information, please see: https://shields.io/
-->
[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]


<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/your_username/your_repository">
    <!-- <img src="images/logo.png" alt="Logo" width="80" height="80"> -->
  </a>

<h3 align="center">Web Crawler for LLM Input</h3>

  <p align="center">
    A versatile web crawler designed to extract high-quality content from websites and convert it into clean, token-efficient Markdown for use as input for Large Language Models (LLMs).
    <br />
    <a href="https://github.com/your_username/your_repository"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/your_username/your_repository">View Demo</a>
    ·
    <a href="https://github.com/your_username/your_repository/issues">Report Bug</a>
    ·
    <a href="https://github.com/your_username/your_repository/issues">Request Feature</a>
  </p>
</div>



<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>



<!-- ABOUT THE PROJECT -->
## About The Project

This tool provides a reliable way to feed technical and official documentation into Large Language Models like Gemini and Claude. The primary use case is to crawl vendor documentation, extract relevant content locally, and use the resulting Markdown files as a knowledge base for LLM-based Q&A systems.

Key Features:
*   **Flexible Crawling:** Supports both a fast `curl`-based method for static sites and a `headless Chrome` (via Playwright) method for JavaScript-rendered dynamic sites.
*   **Content Extraction:** Precisely targets content using CSS selectors defined per site.
*   **Markdown Conversion:** Converts scraped HTML into clean, well-structured Markdown using `turndown`.
*   **Token Optimization:** Normalizes the generated Markdown to improve token efficiency by removing unnecessary whitespace, redundant elements, and invisible characters.
*   **URL Discovery:** Can automatically extract URLs from a given HTML file (e.g., a sitemap) to generate a crawl list.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

This project is built with the following technologies:

*   [![Node.js][Node.js]][Node-url]
*   [![TypeScript][TypeScript]][TypeScript-url]
*   [![Playwright][Playwright]][Playwright-url]
*   [![Cheerio][Cheerio]][Cheerio-url]
*   [![Turndown][Turndown]][Turndown-url]
*   [![Commander.js][Commander.js]][Commander-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- GETTING STARTED -->
## Getting Started

Follow these steps to get a local copy up and running.

### Prerequisites

Make sure you have Node.js and npm installed.
*   **Node.js:** v20 LTS or higher
*   **npm:** Comes with Node.js

### Installation

1.  Clone the repo
    ```sh
    git clone https://github.com/your_username/your_repository.git
    ```
2.  Install NPM packages
    ```sh
    npm install
    ```
3.  Install Playwright browsers
    ```sh
    npx playwright install
    ```

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- USAGE EXAMPLES -->
## Usage

The crawler is configured via a `config.yaml` file and controlled through a CLI.

### Configuration

Create a `config.yaml` to define the sites you want to crawl.

```yaml
# config.yaml
output:
  root_dir: ./output
  log_file: ./logs/crawl.log

crawl:
  wait_seconds: 1
  timeout_seconds: 30

sites:
  - name: example-docs
    base_url: https://docs.example.com
    method: curl              # 'curl' for static, 'headless' for dynamic
    selectors:                # CSS selectors for main content
      - article.main-content
      - div.documentation
    urls_file: ./urls/example-docs.txt # File with URL paths

  - name: spa-site
    base_url: https://spa.example.com
    method: headless
    selectors:
      - main.content
    wait_for_selector: div.loaded-content # Wait for this element to appear
    urls_file: ./urls/spa-site.txt
```

### CLI Commands

Here are some examples of how to run the crawler:

1.  **Run a full crawl based on the config file:**
    ```sh
    npx webcrawler --config config.yaml
    ```

2.  **Crawl only a specific site defined in the config:**
    ```sh
    npx webcrawler --config config.yaml --site example-docs
    ```

3.  **Extract URLs from an HTML file:**
    This command reads an HTML file, finds all links belonging to the same domain, and saves them to a text file.
    ```sh
    npx webcrawler extract-urls --input sitemap.html --output urls.txt --base-url https://docs.example.com
    ```

4.  **Perform a dry run:**
    Lists the URLs that would be crawled without actually fetching them.
    ```sh
    npx webcrawler --config config.yaml --dry-run
    ```

5.  **Enable verbose logging:**
    ```sh
    npx webcrawler --config config.yaml --verbose
    ```

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- ROADMAP -->
## Roadmap

See the [open issues](https://github.com/your_username/your_repository/issues) for a full list of proposed features (and known issues).

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- LICENSE -->
## License

Distributed under the MIT License. See `LICENSE.txt` for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- CONTACT -->
## Contact

Your Name - [@your_twitter](https://twitter.com/your_twitter) - email@example.com

Project Link: [https://github.com/your_username/your_repository](https://github.com/your_username/your_repository)

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- ACKNOWLEDGMENTS -->
## Acknowledgments

*   [othneildrew/Best-README-Template](https://github.com/othneildrew/Best-README-Template)
*   [Shields.io](https://shields.io)
*   [Playwright](https://playwright.dev/)
*   [Turndown](https://github.com/mixmark-io/turndown)

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[contributors-shield]: https://img.shields.io/github/contributors/your_username/your_repository.svg?style=for-the-badge
[contributors-url]: https://github.com/your_username/your_repository/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/your_username/your_repository.svg?style=for-the-badge
[forks-url]: https://github.com/your_username/your_repository/network/members
[stars-shield]: https://img.shields.io/github/stars/your_username/your_repository.svg?style=for-the-badge
[stars-url]: https://github.com/your_username/your_repository/stargazers
[issues-shield]: https://img.shields.io/github/issues/your_username/your_repository.svg?style=for-the-badge
[issues-url]: https://github.com/your_username/your_repository/issues
[license-shield]: https://img.shields.io/github/license/your_username/your_repository.svg?style=for-the-badge
[license-url]: https://github.com/your_username/your_repository/blob/master/LICENSE.txt

[Node.js]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[Node-url]: https://nodejs.org/
[TypeScript]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Playwright]: https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white
[Playwright-url]: https://playwright.dev/
[Cheerio]: https://img.shields.io/badge/Cheerio-E84C04?style=for-the-badge&logo=cheerio&logoColor=white
[Cheerio-url]: https://cheerio.js.org/
[Turndown]: https://img.shields.io/badge/Turndown-FFFFFF?style=for-the-badge
[Turndown-url]: https://github.com/mixmark-io/turndown
[Commander.js]: https://img.shields.io/badge/Commander.js-000000?style=for-the-badge
[Commander-url]: https://github.com/tj/commander.js
