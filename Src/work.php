<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Portfolio - Work</title>

    <link rel="stylesheet" href="./output.css">
    <link rel="stylesheet" href="./style.css">
    <link rel="stylesheet" href="./transitions.css">
    <link rel="stylesheet" href="./projectMenu.css">

    <style>
        @import url('https://fonts.googleapis.com/css2?family=Italiana&display=swap');
    </style>

    <script type="importmap">
    {
        "imports": {
            "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
            "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
        }
    }
    </script>

</head>
<body class="bg-[#2DB37B] min-h-screen">

    <?php require_once '../partials/work/menu.php'; ?>

    <?php require_once '../partials/work/spotify.php'; ?>

    <?php require_once '../partials/work/destination.php'; ?>

    <?php require_once '../partials/work/sidebar.php'; ?>

    <script type="module" src="../script/spotify3d.js"></script>
    <script src="../script/projectMenu.js"></script>
    <script type="module" src="../script/vinyl3d.js"></script>

</body>
</html>
