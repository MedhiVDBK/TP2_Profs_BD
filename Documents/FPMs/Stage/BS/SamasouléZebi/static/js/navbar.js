document.addEventListener('DOMContentLoaded', async function() {
    const navbarContainer = document.getElementById('navbar-container');
    let usernameDisplay = 'Invité';
    let logoutButtonHtml = '';
    let adminClientSelectorHtml = ''; // Pour le sélecteur de client admin
    let adminFilterSelectorHtml = ''; // Pour le sélecteur de filtres admin
    let adminCreateFilterButtonHtml = ''; // Pour le bouton "Créer un filtre"

    let userData = { logged_in: false, username: 'Guest', role: 'guest', active_client_id: null, active_client_name: null };

    // Récupérer les informations de l'utilisateur depuis le serveur
    try {
        const response = await fetch('/get_user_info');
        if (response.ok) {
            userData = await response.json();
            console.log('Infos utilisateur récupérées:', userData);
        } else {
            console.error('Erreur lors de la récupération des infos utilisateur:', response.statusText);
        }
    } catch (error) {
        console.error('Erreur de connexion lors de la récupération des infos utilisateur:', error);
    }

    if (userData.logged_in) {
        usernameDisplay = userData.username;
        if (userData.role === 'admin') {
            usernameDisplay = `Admin (${userData.username})`;

            // Si l'utilisateur est admin, ajouter le sélecteur de client
            let clients = [];
            try {
                const clientsResponse = await fetch('/api/clients');
                if (clientsResponse.ok) {
                    clients = await clientsResponse.json();
                } else {
                    console.error('Erreur lors du chargement des clients:', clientsResponse.statusText);
                }
            } catch (error) {
                console.error('Erreur de connexion lors du chargement des clients:', error);
            }

            let clientOptionsHtml = '<option value="">Tous les clients</option>';
            clients.forEach(client => {
                const selected = (userData.active_client_id === client.id) ? 'selected' : '';
                clientOptionsHtml += `<option value="${client.id}" ${selected}>${client.name}</option>`;
            });
            console.log("Options de clients générées:", clientOptionsHtml);
            adminClientSelectorHtml = `
                <li class="nav-item dropdown no-arrow mx-1">
                    <a class="nav-link dropdown-toggle" href="#" id="clientSelectDropdown" role="button"
                        data-toggle="dropdown"  aria-haspopup="true" aria-expanded="false">
                        <i class="fas fa-users fa-fw"></i>
                        <span class="d-none d-lg-inline text-gray-600 small">Client Actif: ${userData.active_client_name || 'Aucun'}</span>
                    </a>
                    <div class="dropdown-menu dropdown-menu-right shadow animated--grow-in"
                        aria-labelledby="clientSelectDropdown">
                        <h6 class="dropdown-header">Sélectionner un client</h6>
                        <div class="p-2">
                            <select class="form-control" id="activeClientSelector">
                                ${clientOptionsHtml}
                            </select>
                        </div>
                    </div>
                </li>
            `;
            

            //Si l'utilisateur est admin, ajouter le sélecteur de filtres
            let filters = [];
            try {
                const filtersResponse = await fetch('/api/filters');
                if (filtersResponse.ok) {
                    filters = await filtersResponse.json();
                    filtres = filters.filters;
                    
                } else {
                    console.error('Erreur lors du chargement des filtres:', filtersResponse.statusText);
                }
            } catch (error) {
                console.error('Erreur de connexion lors du chargement des filtres:', error);
            }
            
            try {
                let filterOptionsHtml = '';
                filtres.forEach(filter => {
                    filterOptionsHtml += `
                        <div class="form-check p-2">
                            <input class="form-check-input filter-checkbox" type="checkbox" value="${filter.id}" id="filter-${filter.id}">
                            <label class="form-check-label" for="filter-${filter.id}">${filter.colonne}:${filter.valeure}${filter.operateur}</label>
                        </div>
                    `;
                });
           

                adminFilterSelectorHtml = `
                    <li class="nav-item dropdown no-arrow mx-1">
                        <a class="nav-link dropdown-toggle" href="#" id="filterSelectDropdown" role="button"
                            data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                            <i class="fas fa-filter fa-fw"></i>
                            <span class="d-none d-lg-inline text-gray-600 small">Filtres</span>
                        </a>
                        <div class="dropdown-menu dropdown-menu-right shadow animated--grow-in p-3"
                            aria-labelledby="filterSelectDropdown">
                            <h6 class="dropdown-header">Filtres</h6>
                            <div id="filter-list-container">
                                ${filterOptionsHtml}
                            </div>
                        </div>
                    </li>
                `;
            } catch (error) {
                console.error('Erreur lors de la génération des options de filtres:', error);
            }
            
            // Ajouter le bouton "Créer un filtre" en tant qu'élément de navigation séparé
            adminCreateFilterButtonHtml = `
            <li class="nav-item mx-1">
                <a class="nav-link" href="#" data-toggle="modal" data-target="#filterModal">
                    <i class="fas fa-plus fa-sm fa-fw"></i>
                    <span class="d-none d-lg-inline text-gray-600 small">Créer un filtre</span>
                </a>
            </li>
        `;


        }

        logoutButtonHtml = `
            <a class="dropdown-item" href="/logout">
                <i class="fas fa-sign-out-alt fa-sm fa-fw mr-2 text-gray-400"></i>
                Déconnexion
            </a>
        `;
    } else {
        logoutButtonHtml = `
            <a class="dropdown-item" href="/login">
                <i class="fas fa-sign-in-alt fa-sm fa-fw mr-2 text-gray-400"></i>
                Connexion
            </a>
        `;
    }

    
    try
        {
            filter_infos = await getFileDetails();
        }
    catch (error)
        {
            console.error('Erreur lors de la récupération des détails du fichier:', error);
            filter_infos = { name: "Mon filtre", headers: [], id: null };
        }
    try{
    const navbarHtml = `
        <nav class="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow">
            <button id="sidebarToggleTop" class="btn btn-link d-md-none rounded-circle mr-3">
                <i class="fa fa-bars"></i>
            </button>
            <ul class="navbar-nav ml-auto">
                ${adminClientSelectorHtml} ${adminFilterSelectorHtml} ${adminCreateFilterButtonHtml} <div class="topbar-divider d-none d-sm-block"></div>
                <li class="nav-item dropdown no-arrow">
                    <a class="nav-link dropdown-toggle" href="#" id="userDropdown" role="button"
                        data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                        <span class="mr-2 d-none d-lg-inline text-gray-600 small">${usernameDisplay}</span>
                        <img class="img-profile rounded-circle"
                            src="{{ url_for('static', filename='img/undraw_profile.svg') }}">
                    </a>
                    <div class="dropdown-menu dropdown-menu-right shadow animated--grow-in"
                        aria-labelledby="userDropdown">
                        <a class="dropdown-item" href="#">
                            <i class="fas fa-user fa-sm fa-fw mr-2 text-gray-400"></i>
                            Profile
                        </a>
                        <a class="dropdown-item" href="#">
                            <i class="fas fa-cogs fa-sm fa-fw mr-2 text-gray-400"></i>
                            Settings
                        </a>
                        <a class="dropdown-item" href="#">
                            <i class="fas fa-list fa-sm fa-fw mr-2 text-gray-400"></i>
                            Activity Log
                        </a>
                        <div class="dropdown-divider"></div>
                        ${logoutButtonHtml}
                    </div>
                </li>
            </ul>
        </nav>
    `;
    navbarContainer.innerHTML = navbarHtml;
    }
    catch (error) {
        console.error('Erreur lors de la génération de la navbar:', error);
    }
    // Ajouter la modale dans le body après la navbar

    // --- [Fix dropdown + select] Garder le menu ouvert quand on interagit dedans
    const $clientDropdown = $('#clientSelectDropdown').closest('.dropdown, .nav-item.dropdown');

    // Empêche la fermeture si le clic vient de l'intérieur du menu (Bootstrap 4)
    $clientDropdown.on('hide.bs.dropdown', function (e) {
    const ce = e.clickEvent;
    if (ce && $(ce.target).closest('.dropdown-menu').length) {
        e.preventDefault(); // ne pas fermer si clic dans le menu
    }
    });

    // Empêche que le <select> fasse fermer le menu (capture = true)
    const sel = document.getElementById('activeClientSelector');
    if (sel) {
    ['click', 'mousedown', 'mouseup', 'touchstart', 'pointerdown'].forEach(evt => {
        sel.addEventListener(evt, ev => ev.stopPropagation(), true);
    });
    }

    

    const headers = filter_infos.headers || [];
    const name = filter_infos.name || "Mon filtre";
    const file_id = filter_infos.id || null;


    // Générer les options HTML
    const optionsHtml = headers.map(h => `<option value="${h}">${h}</option>`).join('');
    const modalHtml = `
    <div class="modal fade" id="filterModal" tabindex="-1" role="dialog" aria-labelledby="filterModalLabel" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
        <div class="modal-header">
            <h5 class="modal-title" id="filterModalLabel">Créer un filtre</h5>
            <button type="button" class="close" data-dismiss="modal" aria-label="Fermer">
            <span aria-hidden="true">&times;</span>
            </button>
        </div>
        <form id="filterForm">
        <div class="modal-body">
            
            <div class="form-group">
                <label for="Filtrer par rapport à ">Filtrer par rapport à</label>
                
                <select type="text" class="form-control" id="colonne" name="colonne" required>
                ${optionsHtml}
                </select>
            </div>
            <div class="form-group">
                <label for="field2">Valeur</label>
                <input type="text" class="form-control" id="valeure" name="valeure" required>
                
            </div>
            <div class="form-group">
                <label for="field3">Oprérateur</label>
                <select id='operateur' name='operateur'>
                    <option value='>'>strictement plus grand</option>
                    <option value='<'>strictement plus petit</option>
                    <option value='>='>plus grand</option>
                    <option value='<='>plus petit</option>
                    <option value='=='>égal</option>
                    <option value='!='>différent</option>
                </select>

            </div>
            </div>
            <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-dismiss="modal">Fermer</button>
            <button id="submit_filter" type="button" class="btn btn-primary" onclick="send_filter()" >Valider</button>
            </div>
        </form>
        </div>
    </div>
    </div>
    `;

    


document.body.insertAdjacentHTML("beforeend", modalHtml);


    // Ajouter l'écouteur d'événement pour le sélecteur de client après que le HTML soit injecté
    console.log("Initialisation des interactions de la navbar avec les données utilisateur:", userData.logged_in, userData.role);
    if (userData.logged_in && userData.role === 'admin') {
        console.log("Initialisation des interactions de la navbar pour l'admin.");
        // Empêcher la fermeture des dropdowns lors du clic à l'intérieur
        const dropdownsToStopPropagation = ['#clientSelectDropdown', '#filterSelectDropdown'];
        dropdownsToStopPropagation.forEach(dropdownId => {
            const dropdownToggle = $(dropdownId);
            if (dropdownToggle.length) {
                dropdownToggle.parent().find('.dropdown-menu').on('click', function(e) {
                    e.stopPropagation();
                });
            }
        });

        // Gestion du sélecteur de client (fermer le menu + recharger après succès)
        const activeClientSelector = document.getElementById('activeClientSelector');
        console.log("Sélecteur de client actif trouvé:", activeClientSelector);
        if (activeClientSelector) {
        const onClientPicked = async function () {
            console.log("Client sélectionné:", this.value);
            const selectedClientId = this.value;
            const url = selectedClientId ? `/set_active_client/${selectedClientId}` : `/set_active_client/0`;

            try {
            const response = await fetch(url, { method: 'POST' });
            // .json() peut échouer si la réponse est vide -> on protège
            let result = {};
            try { result = await response.json(); } catch (_) {}

            if (response.ok) {
                console.log(result.message || 'Client actif mis à jour.');
                // Fermer explicitement le dropdown (Bootstrap 4)
                const $clientDropdown = $('#clientSelectDropdown').closest('.dropdown, .nav-item.dropdown');
                $clientDropdown.find('#clientSelectDropdown').dropdown('hide');
                // Recharger
                window.location.reload();
            } else {
                console.error('Erreur lors de la définition du client actif:', result.error || response.statusText);
            }
            } catch (error) {
            console.error('Erreur de connexion lors de la définition du client actif:', error);
            }
        };

        // Certains navigateurs n’émettent 'change' qu’à la perte de focus : on écoute aussi 'input'
        activeClientSelector.addEventListener('change', onClientPicked);
        activeClientSelector.addEventListener('input', onClientPicked);
        }

        
        // Gestion des cases à cocher de filtres
        const filterCheckboxes = document.querySelectorAll('.filter-checkbox');
        filterCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const selectedFilters = Array.from(document.querySelectorAll('.filter-checkbox:checked')).map(cb => cb.value);
                console.log("Filtres sélectionnés:", selectedFilters);
                // Ici, vous pouvez appeler une fonction pour mettre à jour l'affichage des données
                // en fonction des filtres sélectionnés. Par exemple:
                // updateDataWithFilters(selectedFilters);
            });
        });

        // Gestion du bouton "Créer un filtre"
        const createFilterBtn = document.getElementById('createFilterBtn');
        if (createFilterBtn) {
            createFilterBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log("Bouton 'Créer un filtre' cliqué.");
                // Rediriger ou ouvrir une modale pour créer un nouveau filtre
                // window.location.href = '/create_filter_page';
            });
        }
    }
});
async function getFileDetails() {
    const filter_info_response = await fetch('/api/file_details');
    if (filter_info_response.ok) {
        const filter_info = await filter_info_response.json();
        const filename = filter_info.name || "Mon filtre";
        const headers = filter_info.headers || [];
        const id = filter_info.id || null;
        return { name: filename, headers: headers, id: id };
    } else {
        console.error('Erreur lors de la récupération des détails des fichiers:', filter_info_response.statusText);
    }
}
async function send_filter() {
    console.log("Envoi du formulaire de filtre...");
    const colonne = document.getElementById('colonne').value;
    const valeure = document.getElementById('valeure').value;
    const operateur = document.getElementById('operateur').value;


    const filterData = {
        colonne: colonne,
        valeure: valeure,
        operateur: operateur
    };

    try {
        const response = await fetch('/api/filters', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(filterData)
        });

        const result = await response.json();
        if (response.ok) {
            console.log('Filtre créé avec succès:', result);
            // Fermer la modale
            $('#filterModal').modal('hide');
            // Optionnel: recharger la page ou mettre à jour la liste des filtres
            location.reload();
        } else {
            console.error('Erreur lors de la création du filtre:', result.error);
        }
    } catch (error) {
        console.error('Erreur de connexion lors de la création du filtre:', error);
    }
}
// async function loadFilters() {
//     try {
//         const response = await fetch('/api/filters');
//         if (!response.ok) {
//             console.error('Erreur lors du chargement des filtres:', response.statusText);
//             return;
//         }

//         const data = await response.json();
//         const filters = data.filters; // tableau de filtres [{id, colonne, valeure, operateur}, ...]
//         console.log('Filtres chargés:', filters);

//         const select = document.getElementById('filtersNavbar');
//         select.innerHTML = '<option value="">-- Sélectionner un filtre --</option>';

//         filters.forEach(f => {
//             const option = document.createElement('option');
//             option.value = f.id; // ou f.colonne si tu veux appliquer directement la colonne
//             option.textContent = `${f.colonne} ${f.operateur} ${f.valeure}`;
//             select.appendChild(option);
//         });

//     } catch (err) {
//         console.error('Erreur lors de la récupération des filtres:', err);
//     }
// }
