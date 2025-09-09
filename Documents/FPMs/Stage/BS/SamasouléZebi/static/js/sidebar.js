document.addEventListener('DOMContentLoaded', async function() {

    const sidebarContainer = document.getElementById('sidebar-container');
    if (!sidebarContainer) {
        console.error("Conteneur de la barre latérale avec l'ID 'sidebar-container' introuvable.");
        return;
    }

    let userRole = 'guest'; // Rôle par défaut si non connecté ou en cas d'erreur
    try {
        const response = await fetch('/get_user_info');
        const userData = await response.json();
        if (response.ok && userData.logged_in) {
            userRole = userData.role;
        }
    } catch (error) {
        console.error('Erreur lors de la récupération des infos utilisateur pour la sidebar:', error);
    }

    // Définition de la structure de la barre latérale
    // Chaque élément représente un lien, un séparateur ou un titre.
    // Le lien 'Tables' est conditionnel au rôle de l'utilisateur.
    const sidebarConfig = [
        {
            type: 'link',
            title: 'Executive summary',
            icon: 'fas fa-fw fa-tachometer-alt',
            href: 'index.html', // Assurez-vous que cette page existe dans templates/
            id: 'dashboard'
        },
        {
            type: 'divider'
        },
        // Vos 5 pages personnalisées
        {
            type: 'link',
            title: 'Le centre commercial',
            icon: 'fas fa-fw fa-home',
            href: 'ma-page1.html', // Assurez-vous que cette page existe dans templates/
            id: 'ma-page1'
        },
        {
            type: 'link',
            title: 'La clientèle',
            icon: 'fas fa-fw fa-users',
            href: 'ma-page2.html', // Assurez-vous que cette page existe dans templates/
            id: 'ma-page2'
        },
        {
            type: 'link',
            title: 'Les concurrents',
            icon: 'fas fa-fw fa-sitemap',
            href: 'ma-page3.html', // Assurez-vous que cette page existe dans templates/
            id: 'ma-page3'
        },
        {
            type: 'link',
            title: 'Analyse géographique',
            icon: 'fas fa-fw fa-globe',
            href: 'ma-page4.html', // Assurez-vous que cette page existe dans templates/
            id: 'ma-page4'
        },
        {
            type: 'link',
            title: 'Stratégies',
            icon: 'fas fa-fw fa-comments',
            href: 'ma-page5.html', // Assurez-vous que cette page existe dans templates/
            id: 'ma-page5'
        },
        {
            type: 'divider'
        },
        {
            type: 'heading',
            text: 'Base de données'
        },
        // Le lien 'Tables' est ajouté uniquement si l'utilisateur est 'admin'
        ...(userRole === 'admin' ? [{
            type: 'link',
            title: 'Tables',
            icon: 'fas fa-fw fa-table',
            href: 'tables.html', // Assurez-vous que cette page existe dans templates/
            id: 'tables'
        }] : []) // Si ce n'est pas admin, un tableau vide est ajouté, ce qui n'ajoute rien.
    ];

    // Récupérer le nom du fichier HTML actuel pour marquer le lien actif dans la sidebar
    const currentPage = window.location.pathname.split('/').pop();

    // Construire le HTML de la barre latérale
    let sidebarContentHtml = '';

    // Début de la structure de la barre latérale SB Admin 2
    sidebarContentHtml += `
        <ul class="navbar-nav bg-gradient-primary sidebar sidebar-dark accordion" id="accordionSidebar">
            <!-- Brand de la sidebar avec votre logo -->
            <a class="sidebar-brand d-flex align-items-center justify-content-center" href="index.html">
                <div class="sidebar-brand-icon">
                    <!-- Votre image PNG. Assurez-vous que 'votre_logo.png' est dans static/img/ -->
                    <img src="/static/img/Logo_GEO.png" alt="Votre Logo" style="width: 150px; height: auto;">
                </div>
                <!-- Vous pouvez ajouter un texte à côté du logo si vous le souhaitez -->
                <!-- <div class="sidebar-brand-text mx-3">Votre Nom</div> -->
            </a>
            <hr class="sidebar-divider my-0">
    `;

    // Parcourir la configuration pour ajouter les éléments au HTML
    sidebarConfig.forEach(item => {
        if (item.type === 'link') {
            const isActive = currentPage === item.href ? ' active' : '';
            sidebarContentHtml += `
                <li class="nav-item${isActive}">
                    <a class="nav-link" href="${item.href}">
                        <i class="${item.icon}"></i>
                        <span>${item.title}</span>
                    </a>
                </li>
            `;
        } else if (item.type === 'divider') {
            sidebarContentHtml += `
                <hr class="sidebar-divider">
            `;
        } else if (item.type === 'heading') {
            sidebarContentHtml += `
                <div class="sidebar-heading">
                    ${item.text}
                </div>
            `;
        }
        // Les types 'collapse' ne sont pas inclus dans cette version simplifiée,
        // mais peuvent être ajoutés ici si nécessaire avec leur propre logique.
    });

    // Ajout du Sidebar Toggler (bouton de bascule de la barre latérale)
    sidebarContentHtml += `
            <hr class="sidebar-divider d-none d-md-block">
            <div class="text-center d-none d-md-inline">
                <button class="rounded-circle border-0" id="sidebarToggle"></button>
            </div>
        </ul>
    `;

    // Insérer le HTML généré dans le conteneur de la barre latérale
    sidebarContainer.innerHTML = sidebarContentHtml;

    // --- Réinitialisation et gestion du comportement du toggle de la sidebar ---
    // Ces lignes sont importantes pour que les boutons de bascule fonctionnent.
    // Elles doivent être exécutées APRÈS que la sidebar soit injectée dans le DOM.
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarToggleTop = document.getElementById('sidebarToggleTop'); // Bouton de bascule dans la navbar

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            document.body.classList.toggle('sidebar-toggled');
            sidebar.classList.toggle('toggled');
            if (sidebar.classList.contains('toggled')) {
                // Masquer les sous-menus ouverts quand la sidebar est repliée
                const collapses = sidebar.querySelectorAll('.collapse');
                collapses.forEach(collapse => collapse.classList.remove('show'));
            }
        });
    }

    if (sidebarToggleTop) {
        sidebarToggleTop.addEventListener('click', function() {
            document.body.classList.toggle('sidebar-toggled');
            sidebar.classList.toggle('toggled');
            if (sidebar.classList.contains('toggled')) {
                // Masquer les sous-menus ouverts quand la sidebar est repliée
                const collapses = sidebar.querySelectorAll('.collapse');
                collapses.forEach(collapse => collapse.classList.remove('show'));
            }
        });
    }

    // Note : La logique pour fermer les collapsibles ouverts si on clique en dehors
    // est souvent gérée par le script sb-admin-2.min.js lui-même.
    // Si vous rencontrez des problèmes, cette logique pourrait être ajoutée ici.
});