# Contribution Guidelines

Please note that this project is released with a [Contributor Code of Conduct](code-of-conduct.md). By participating in this project you agree to abide by its terms.

## Guidelines

- Ensure the project is actively related to rclone.
- Include a brief description and a link to the project.
- Check that the project isn't already listed.
- Add new entries in alphabetical order within their section.
- Describe what the project does. Avoid promotional language and badges.
- Do not add inactive, archived, or deprecated projects.

## Adding something awesome

If you have something awesome to contribute to an awesome list, this is how you do it.

You will need a [GitHub account](https://github.com/join)! If you are new to GitHub, [get started here](https://github.com/firstcontributions/first-contributions).

1. Access the awesome list's GitHub page. For example: https://github.com/awesome-rclone/awesome-rclone
2. Click on the `README.md` file
3. Now click on the edit icon. 
4. You can start editing the text of the file in the in-browser editor. Make sure you follow the guidelines above. You can use [GitHub Flavored Markdown](https://help.github.com/articles/github-flavored-markdown/).
5. Say why you're proposing the changes, and then click on "Propose file change".
6. Submit the [pull request](https://help.github.com/articles/using-pull-requests/)!

## Updating your Pull Request

Sometimes, a maintainer of an awesome list will ask you to edit your Pull Request before it is included. This is normally due to spelling errors or because your PR didn't match the guidelines.

[Here](https://github.com/RichardLitt/knowledge/blob/master/github/amending-a-commit-guide.md) is a write up on how to change a Pull Request and the different ways you can do that.

## Working on the website

Edit `README.md` to update the directory. Use `##` for categories, `###` for subcategories and one `- [Name](https://example.org) - Description.` line per entry. Keep the first sentence short because it appears in the homepage preview.

Astro builds the category pages, repository pages, search index, `llms.txt` and sitemap from the list. Link directly to a GitHub, GitLab or Docker Hub repository to give it a project page. Other links open their original destinations. Category introductions and links to rclone documentation live in `src/lib/categories.ts`.

To preview changes locally, use Node.js 24 and run `npm ci`, then `npm run dev`. To reproduce the GitHub Pages checks, run the following from the repository root.

```sh
npm run check
npm test
npm run build
npm run check:dist
```

`npm run preview` serves the production build in `dist/`. The site URL defaults to the domain in `CNAME`. Set `SITE_URL` at build time to target another domain or a subpath.

The flag explainer reads a checked-in snapshot of rclone's command help. To refresh it, install a release of rclone with mount support, run `npm run update:flags` and review the changes in `src/lib/tools/rclone.json`. Normal builds and browser sessions use the snapshot directly.

The Pages build refreshes repository details from GitHub, GitLab and Docker Hub. To update the local snapshot in `src/data/projects.json`, sign in to the GitHub CLI and run `npm run update:projects`. An ordinary local build uses the saved data. When a host is unavailable, the refresh keeps the previous record for each affected project.

The build creates a social preview for each page. It also tracks changes to each page's main content and structured data in `.page-dates.json`. GitHub Actions caches this file between builds. Pages without a previous record start with the current build date.
