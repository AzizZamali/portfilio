STUDY SKILLS PORTFOLIO — Netlify Ready

This is a designed interactive portfolio website for Study Skills, using HTML/CSS/JavaScript and Three.js.

Included:
- Futuristic dark/cyan design, responsive
- 3D floating book + orbital rings + particles
- Activity cards and category filters
- PDF viewer modal and download button
- PDF picker to preview local PDFs temporarily in browser
- Learning Journey, Skills, About, Reflection sections
- Dark/light mode and mobile menu

IMPORTANT PDFS:
The uploaded archive was RAR5 and could not be extracted in this environment. The activity cards are created based on the filenames visible in the archive. For permanent hosting, copy your 8 PDFs into the `documents` folder using the exact names below:

1. Activite1EtudedecasAzizZamali.pdf
2. Activite2Defi7joursAzizZamali.pdf
3. Activité ST4.pdf
4. decouverteIsetRades.pdf
5. Portfolio ST1 .pdf
6. SOFTWARE DEVELOPMENT (Soft Dev).pdf
7. ST2GestionTemps.pdf
8. ST3_1 Recherche d'informations.pdf

For preview before adding PDFs, use the “Ajouter mes PDF” button and select them from your computer. This only makes them available in the current browser session, it does not upload them to Netlify.

Deployment:
1. Extract this ZIP.
2. Add your PDFs to the documents/ folder.
3. Deploy the full folder (index.html at its root) to Netlify Drop, or connect it to GitHub.
4. Confirm the PDFs load after deployment.

Three.js is imported from a CDN, so the 3D visual needs internet access.

UPLOAD PASSWORD (simple front-end gate): PortfolioAziz2026!
You can change it in script.js by editing UPLOAD_PASSWORD. This is only a casual gate: because the site is static, visitors can inspect the JavaScript and discover it. For real security, use server-side authentication and storage.

PERMANENT CLOUD UPLOAD:
Read README_SETUP_SUPABASE.txt and run supabase_setup.sql. Configure the project URL + anon/public key in script.js. Create an admin user in Supabase Auth and disable public sign-ups. The site uses Supabase Storage + Database for persistent PDF uploads.
