document.addEventListener('DOMContentLoaded', function() {
    const uploadForm = document.getElementById('uploadForm');
    const uploadMessage = document.getElementById('uploadMessage');
    const fileTableBody = document.getElementById('fileTableBody');

    // Fonction pour uploader un fichier
    uploadForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const fileInput = document.getElementById('csvFile');
        const file = fileInput.files[0];

        if (!file) {
            uploadMessage.innerHTML = '<div class="alert alert-warning">Veuillez sélectionner un fichier.</div>';
            return;
        }

        const formData = new FormData();
        formData.append('csvFile', file);

        try {
            const response = await fetch('/upload_file', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                uploadMessage.innerHTML = `<div class="alert alert-success">${result.message}</div>`;
                loadFiles(); // Recharge la liste des fichiers après un upload réussi
            } else {
                uploadMessage.innerHTML = `<div class="alert alert-danger">${result.error}</div>`;
            }
        } catch (error) {
            uploadMessage.innerHTML = `<div class="alert alert-danger">Erreur de connexion : ${error.message}</div>`;
        }
    });

    // Fonction pour charger la liste des fichiers depuis la BDD
    async function loadFiles() {
        try {
            const response = await fetch('/files');
            const files = await response.json();

            if (response.ok) {
                fileTableBody.innerHTML = ''; // Efface le contenu existant
                files.forEach(file => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${file.id}</td>
                        <td>${file.name}</td>
                        <td>${file.client_id}</td>
                        <td>
                            <a href="/download_file/${file.id}" class="btn btn-success btn-sm">
                                <i class="fas fa-download"></i> Télécharger
                            </a>
                        </td>
                    `;
                    fileTableBody.appendChild(row);
                });
            } else {
                fileTableBody.innerHTML = `<tr><td colspan="4">Erreur lors du chargement des fichiers: ${files.error}</td></tr>`;
            }
        } catch (error) {
            fileTableBody.innerHTML = `<tr><td colspan="4">Erreur de connexion au serveur: ${error.message}</td></tr>`;
        }
    }

    // Charger les fichiers au démarrage de la page
    loadFiles();
});