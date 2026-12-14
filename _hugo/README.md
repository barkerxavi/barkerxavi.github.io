# Xav VFX

Run `hugo server` here and open http://localhost:1313/. Run `hugo --minify` to build into public/. Publish the contents of public/ at the domain root. Tested with Hugo 0.164.0.

Edit Markdown in content/. The JSON at the top of each file defines the title, original URL and optional image or video. Keep the URL spelling and case intact. Put new images under static/ and omit static/ from their paths.

To add a project, copy content/hangar-fire.md, change its filename, URL, title, media and body. Use collections to select projects, featured (homepage gallery), or reels. For searchable FX Notes, match the chapters array IDs to Markdown heading anchors. Remove chapters if your new page has none. Lower weights appear first. The toc flag generates sidebar links from Markdown headings. The homepage shows reels and featured work. Listing pages select collections via groups.

Contact cards use destination directly. The redirect template preserves old contact bookmarks. Videos still use Vimeo and YouTube. The three blog entries had no article text on the live site.
