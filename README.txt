POLONIA MULTI STATLAB PRO - NETLIFY

Conținut:
- index.html: aplicația
- netlify/functions/lotostats.mjs: funcția server-side care citește rezultatele LotoStats și le transmite aplicației
- netlify.toml: configurarea Netlify

IMPORTANT:
Această versiune trebuie publicată ca proiect Netlify care include și folderul netlify/functions.
Un simplu upload al fișierului index.html nu este suficient pentru sincronizarea online.
După publicare, deschide adresa site-ului Netlify. Aplicația încearcă sincronizarea automat la încărcare; butonul verde permite repetarea manuală.

Rezultatele sunt importate în memoria locală a browserului. Exportă periodic backup JSON din aplicație.
