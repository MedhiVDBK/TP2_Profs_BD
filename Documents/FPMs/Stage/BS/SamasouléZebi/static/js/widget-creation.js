// widget-creation.js
// Gère la création de nouveaux widgets via une modal

document.addEventListener('DOMContentLoaded', async function() {
    const widgetModal = $('#widgetCreationModal');
    const widgetTypeSelect = document.getElementById('widgetType');
    const chartOptionsDiv = document.getElementById('chartOptions');
    const textOptionsDiv = document.getElementById('textOptions');
    const dataSourceSelect = document.getElementById('dataSourceSelect');
    const dataColumnSelect = document.getElementById('dataColumn');
    const saveWidgetButton = document.getElementById('saveWidgetButton');
    const widgetNameInput = document.getElementById('widgetName');
    const widgetCreationStatus = document.getElementById('widgetCreationStatus');
    
    // Récupérer le chemin de la page actuelle pour la destination
    const destinationPage = window.location.pathname.split('/').pop();

    let allFiles = [];
    let headers = [];

    // Fonction pour peupler le sélecteur de sources de données avec les fichiers disponibles
    async function populateDataSources() {
        dataSourceSelect.innerHTML = '<option value="">-- Sélectionner un fichier --</option>';
        try {
            const response = await fetch('/files');
            if (!response.ok) throw new Error('Erreur de chargement des fichiers');
            allFiles = await response.json();

            allFiles.forEach(file => {
                const option = document.createElement('option');
                option.value = file.id;
                option.textContent = file.name;
                dataSourceSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Erreur lors du chargement des fichiers:', error);
            widgetCreationStatus.textContent = 'Erreur lors du chargement des fichiers.';
            widgetCreationStatus.classList.add('text-danger');
        }
    }

    // Fonction pour peupler les sélecteurs de colonnes
    async function populateColumns(fileId) {
        dataColumnSelect.innerHTML = '';

        if (!fileId) return;

        try {
            const response = await fetch(`/api/widget/headers/${fileId}`);
            if (!response.ok) throw new Error('Erreur de chargement des en-têtes');
            const data = await response.json();
            headers = data.headers;

            headers.forEach(header => {
                const option = document.createElement('option');
                option.value = header;
                option.textContent = header;
                dataColumnSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Erreur lors du chargement des en-têtes:', error);
            widgetCreationStatus.textContent = 'Erreur lors du chargement des en-têtes.';
            widgetCreationStatus.classList.add('text-danger');
        }
    }

    // Gérer l'affichage conditionnel des options en fonction du type de widget
    widgetTypeSelect.addEventListener('change', function() {
        const selectedType = this.value;
        chartOptionsDiv.classList.add('d-none');
        textOptionsDiv.classList.add('d-none');
        saveWidgetButton.disabled = false;

        if (selectedType === 'bar' || selectedType === 'pie') {
            chartOptionsDiv.classList.remove('d-none');
            populateDataSources();
        } else if (selectedType === 'textual') {
            textOptionsDiv.classList.remove('d-none');
        } else {
            saveWidgetButton.disabled = true;
        }
    });

    // Événement pour charger les colonnes quand un fichier est sélectionné
    dataSourceSelect.addEventListener('change', function() {
        const fileId = this.value;
        populateColumns(fileId);
    });

    // Gérer le clic sur le bouton d'enregistrement
    saveWidgetButton.addEventListener('click', async function(e) {
        e.preventDefault();
        
        const widgetType = widgetTypeSelect.value;
        const widgetName = widgetNameInput.value;
        const destinationPage = window.location.pathname.split('/').pop(); 
        let csvFileId = null;
        let configData = {};
        let dataColumn;

        if (!widgetName || !widgetType) {
            widgetCreationStatus.textContent = 'Veuillez remplir tous les champs obligatoires.';
            widgetCreationStatus.classList.remove('text-success');
            widgetCreationStatus.classList.add('text-danger');
            return;
        }

        if (widgetType === 'bar' || widgetType === 'pie') {
            csvFileId = dataSourceSelect.value;
            dataColumn = dataColumnSelect.value;

            if (!csvFileId || !dataColumn) {
                widgetCreationStatus.textContent = 'Veuillez sélectionner un fichier et une colonne.';
                widgetCreationStatus.classList.remove('text-success');
                widgetCreationStatus.classList.add('text-danger');
                return;
            }
            configData = { dataColumn };
        } else if (widgetType === 'textual') {
            configData = { text_content: document.getElementById('text_content').value };
        }

        const widgetPayload = {
            widget_name: widgetName,
            widget_type: widgetType,
            file_id: csvFileId,
            geojson_file_id: null,
            config_data: configData,
            destination_page: destinationPage,
            column: dataColumn
        };
        console.log('Payload du widget:', widgetPayload);

        try {
            const response = await fetch('/api/widgets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(widgetPayload)
            });

            const result = await response.json();
            if (response.ok) {
                widgetCreationStatus.textContent = result.message;
                widgetCreationStatus.classList.remove('text-danger');
                widgetCreationStatus.classList.add('text-success');
                widgetModal.modal('hide');
                document.dispatchEvent(new CustomEvent('widgetCreated'));
            } else {
                widgetCreationStatus.textContent = result.error || 'Erreur lors de la création du widget.';
                widgetCreationStatus.classList.remove('text-success');
                widgetCreationStatus.classList.add('text-danger');
            }
        } catch (error) {
            widgetCreationStatus.textContent = 'Erreur de connexion au serveur.';
            widgetCreationStatus.classList.remove('text-success');
            widgetCreationStatus.classList.add('text-danger');
            console.error('Erreur:', error);
        }
    });

    // Réinitialiser le formulaire de la modal à chaque ouverture
    widgetModal.on('show.bs.modal', function() {
        widgetNameInput.value = '';
        widgetTypeSelect.value = '';
        chartOptionsDiv.classList.add('d-none');
        textOptionsDiv.classList.add('d-none');
        widgetCreationStatus.textContent = '';
        dataSourceSelect.innerHTML = '';
        dataColumnSelect.innerHTML = '';
        saveWidgetButton.disabled = true;
    });
});