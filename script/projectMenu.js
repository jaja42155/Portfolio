const projectMenu = document.getElementById('projectMenu');
const navBarre = document.getElementById('navBarre');
const spotify = document.getElementById('spotify');

function openMenu() {

    if (projectMenu.classList.contains('visible')) {

        projectMenu.classList.add('open');
        document.body.classList.add('menu-open');

    }

}

function closeMenu() {

    projectMenu.classList.remove('open');
    document.body.classList.remove('menu-open');

}

function showMenu() {

    const top = spotify.getBoundingClientRect().top;
    const bottom = spotify.getBoundingClientRect().bottom;

    if (top <= 1 && bottom >= window.innerHeight - 100) {

        projectMenu.classList.add('visible');
        navBarre.classList.add('visible');

    } else {

        closeMenu();
        projectMenu.classList.remove('visible');
        navBarre.classList.remove('visible');

    }

}

projectMenu.addEventListener('mouseenter', openMenu);
projectMenu.addEventListener('mouseleave', closeMenu);

window.addEventListener('scroll', showMenu);
window.addEventListener('resize', showMenu);

showMenu();