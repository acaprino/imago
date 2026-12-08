# Changelog

One section per release, newest first: `## <version>` and what changed for whoever uses the app. The section of the
version the files hold is the release's notes on GitHub; the pull request into main is refused without it.

## 0.0.4

- Require Sigrid 0.0.25 or later. This brings Sigrid's updated Dreamdiver icon set and 16 new semantic icons to suite apps.

## 0.0.3

- The preset no longer asks Sigrid for strong control borders (`controls: 'strong'`): fields and outline buttons take
  Sigrid's own weight, so an app can use soft fields (`FieldDefaults variant="soft"`) with no dark outline.

## 0.0.2

- Require Sigrid 0.0.23 or later for its Neo-Tokyo icons and updated focus and contrast styles.
- The demo uses Sigrid's colour picker for custom accents and for automatic, custom or disabled spot colours. The `quiet`
  spot uses analogous harmony, and `balanced` and `loud` use complementary harmony.
- The shell starts with solid surfaces and uses glass when it is enabled in the window. The active view's underline follows
  Sigrid's updated Calm motion timings.

## 0.0.1

- The numbering starts again from 0.0.1: the earlier releases (1.x) were withdrawn and their downloads are gone.
- The package's peer `@acaprino/sigrid` is `>=0.0.6`: an app may take every later release of Sigrid.
