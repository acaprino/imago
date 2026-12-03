# Decisions for the owner: Daodan's window

1. **Where do the pages run?** The window opens the server's own address, or the pages are in the exe and call the server (what Daodan's spec of 16 November proposed)? Recommended: the server's address (no change in its protections, one version of everything).
2. **What runs the server?** A private Python with Daodan inside the app's folder (nothing to install, 60–100 MB), or uv on the machine? Recommended: the private Python, from the first ticket.
3. **Closing the window while an analysis runs:** it goes on in the background as it does today when the server stops, or it ends with the window? Recommended: it goes on (the engine's questions end, the analysis is found again at the next start).
4. **The map and the analysis:** two pages of one window now and one page later, or one page at once? Recommended: two pages now, one page after the frame is Imago's.
5. **Who waits for whom?** The window is proved on the branch `port-sigrid` (D1 to D3) while Imago's shell is written, and the port is merged when the frame is Imago's (D6)? Recommended: yes; otherwise everything waits for Imago's shell.
