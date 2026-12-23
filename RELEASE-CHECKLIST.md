# Prima pubblicazione / First publication

Il pacchetto è una beta pronta per test, non risulta ancora pubblicata su GitHub.

1. Confermare il nome del repository (es. casa-next-home-assistant), account GitHub e licenza. La MIT inclusa è una proposta permissiva: consente il riutilizzo e la vendita da parte di terzi. Valutarla prima della pubblicazione.
2. Creare un repository pubblico GitHub, descrizione: "Adaptive Home Assistant dashboard with local device artwork and interactive schematic 3D floor plan".
3. Copiare l'intero contenuto di questa cartella nel repository, inclusa .github. Attivare Issues e aggiungere i topic home-assistant, lovelace, hacs, dashboard, smart-home. Aggiungere una destinazione di supporto soltanto quando il titolare la conferma.
4. Eseguire il workflow GitHub Validate Casa Next. Il test locale è già passato; il controllo HACS deve essere eseguito sul repository reale. Non ignorare i controlli falliti.
5. Creare una release di prova 1.0.0-beta.1 (prerelease) e allegare dist/casa-next.js se si desidera distribuire il file come asset. Testare l'installazione in Marketplace con la categoria Dashboard.
6. Provare su almeno due installazioni Home Assistant reali, con aree e dispositivi diversi, computer e cellulare; verificare risorse, stati non disponibili, permessi, videocamere e comandi.
7. Risolvere gli eventuali bug e pubblicare una release stabile 1.0.0 (non solo un tag), aggiornando VERSION nel JS e il README.
8. Richiedere l'inserimento nel catalogo hacs/default, categoria plugin, tramite pull request del proprietario o di un contributore importante. La revisione può richiedere mesi; nel frattempo è possibile distribuire il link del repository come custom repository.
9. Quando è stato deciso un metodo di sostegno, copiare .github/FUNDING.yml.example in .github/FUNDING.yml e inserire account reali. Nessun pagamento per download è previsto dal Marketplace.

Documentazione ufficiale:
- https://contributors.home-assistant.io/marketplace/guides/dashboard/
- https://contributors.home-assistant.io/marketplace/guides/catalog/
- https://contributors.home-assistant.io/marketplace/reference/hacs-json/
- https://github.com/hacs/action
- https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/displaying-a-sponsor-button-in-your-repository
