<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Portfolio - About</title>

    <link rel="stylesheet" href="./output.css">

    <style>
        @import url('https://fonts.googleapis.com/css2?family=Italiana&family=Inter:wght@400;500;600;700&display=swap');

        body {
            font-family: "Inter", sans-serif;
        }
        .italiana {
            font-family: "Italiana", serif;
        }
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

<body class="flex flex-col min-h-screen bg-[#FCFCFC] text-[#12232C]">

    <nav class="flex justify-between items-center w-full px-6 md:px-10 py-8 mb-10">
        <img src="../asset/Images/lnn.svg" alt="Linkedin" class="size-7">

        <a href="../src/work.php" class="text-sm tracking-widest">
            BACK TO MENU
        </a>
    </nav>

    <main class="flex flex-col px-6 md:px-10">

        <div class="flex flex-col lg:flex-row items-center">

        <div class="w-full lg:w-3/5">

                <p class="text-sm tracking-widest text-[#929FA3]">
                    01 - ABOUT ME
                </p>

                <h1 class="italiana text-7xl md:text-9xl xl:text-[11vw] leading-none mb-8">
                    About me.
                </h1>

                <h2 class="text-3xl font-medium">
                    Développeur web en formation.
                </h2>

                <p class="text-2xl">
                    Passionné par le développement, le design et la création d'expériences numériques interactives.
                </p>

                <p class="text-xl text-[#929292] mt-8">
                    Actuellement en formation chez Garage404.
                </p>

            </div>

            <div id="garage3d" class="w-full lg:w-2/5 h-[350px] ">
            </div>

        </div>

        <div class="bg-[#D9D9D9] w-full h-0.5 my-16"></div>

        <div class="pl-5">
            <p class="text-sm tracking-widest text-[#929FA3] mb-8">
                02 - MY SKILLS
            </p>

            <h2 class="text-4xl md:text-6xl xl:text-8xl font-semibold">
                HTML · CSS · PHP · JS
            </h2>
        </div>

    </main>

    <footer class="flex justify-between items-center mt-auto px-6 md:px-14 pt-16 pb-10 text-[#929FA3] tracking-widest">
        <p>2026</p>
        <p>PORTFOLIO - ABOUT</p>
    </footer>
    <script type="module" src="../script/garage3d.js"></script>
</body>
</html>