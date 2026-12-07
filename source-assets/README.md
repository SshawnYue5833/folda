# Source assets

These files are intentionally kept **outside** the Mini Program package because WeChat's main package limit is 2 MB.

- `msedge_Sa2dys2LWb.mp4` — original celebration reference recording.
- `celebration-video.mp4` — cropped/optimized derivative created during iteration.
- `celebration-poster.jpg` — poster frame from the derivative.
- `issue-celebration-panel.mp4` — screen recording of the previous panel-style celebration used for the redesign review.

The shipped app no longer displays a video panel. The new-entry celebration is a full-screen confetti animation implemented in WXSS, with a large headline and muted supporting message over the background, so it renders crisply at any screen size and adds no media payload to the package.
