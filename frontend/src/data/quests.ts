import type { Quest, QuestCategory } from './types';

export const QUEST_CATEGORIES: QuestCategory[] = ['Web Dev', 'Backend', 'IoT', 'AI'];

export const quests: Quest[] = [
    {
        id: 'aquasmart',
        title: 'AquaSmart',
        subtitle: 'Snakehead fry monitoring with YOLO + IoT',
        description:
            'Counts live and dead snakehead fry in real time with a custom YOLO model running on a Raspberry Pi 4 (NCNN, no GPU). ESP32 and Wemos sensors add water temperature, pH, turbidity and dissolved oxygen to a Flask dashboard.',
        categories: ['AI', 'IoT'],
        tags: ['Python', 'YOLO', 'OpenCV', 'Flask', 'Raspberry Pi', 'ESP32'],
        year: 2026,
        repoUrl: 'https://github.com/N-VenZ13/Yolo-smart-gabus-detection',
        image: '/images/projects/aquasmart.png',
        imageAlt: 'AquaSmart dashboard with live fish detection stream and water-quality charts',
    },
    {
        id: 'nol-tahun',
        title: 'Nol Tahun',
        subtitle: 'Junior developer job finder',
        description:
            'Collects IT job listings from public APIs and company career pages, removes duplicates and makes them searchable. A Go service fetches sources in parallel; a Laravel site adds filters, an application tracker and daily email alerts.',
        categories: ['Web Dev', 'Backend'],
        tags: ['Go', 'Laravel', 'PostgreSQL', 'Docker'],
        year: 2026,
        repoUrl: 'https://github.com/N-VenZ13/job-hunt_with-laravelgo',
        image: '/images/projects/nol-tahun.png',
        imageAlt: 'Nol Tahun home page with a chart of jobs by years of experience and a list of openings',
    },
    {
        id: 'webgis-pali',
        title: 'WebGIS PALI',
        subtitle: 'Village welfare mapping with K-Means',
        description:
            'WebGIS for mapping village welfare in PALI Regency. It clusters villages on 8 infrastructure and social indicators with K-Means written in plain PHP, shown on a Leaflet map with district-to-village drill-down.',
        categories: ['Web Dev', 'AI'],
        tags: ['Laravel', 'PHP', 'MySQL', 'Leaflet', 'Tailwind', 'Chart.js'],
        year: 2026,
        repoUrl: 'https://github.com/N-VenZ13/clustering-pali',
        image: '/images/projects/webgis-pali.png',
        imageAlt: 'Map of PALI Regency districts colored by welfare cluster',
    },
    {
        id: 'sipaten',
        title: 'SIPATEN',
        subtitle: '360° employee performance decision support',
        description:
            'Employee performance decision-support system built during my internship at BPS Muara Enim. It combines 360° peer reviews, leader evaluations, SKP and discipline scores, then ranks employees using the SAW method.',
        categories: ['Web Dev', 'Backend'],
        tags: ['Laravel', 'PHP', 'MySQL', 'Tailwind', 'Alpine.js'],
        year: 2025,
        repoUrl: 'https://github.com/N-VenZ13/pegawai-teladan',
        image: '/images/projects/sipaten.png',
        imageAlt: 'SIPATEN admin dashboard',
        context: 'Internship · BPS Muara Enim',
    },
    {
        id: 'agribot',
        title: 'Agribot',
        subtitle: 'Semi-autonomous plant watering robot',
        description:
            'A Raspberry Pi 4 detects plants by color with OpenCV and tells an Arduino Mega when to stop and water them. Includes an Android app for manual control.',
        categories: ['IoT'],
        tags: ['Python', 'OpenCV', 'Raspberry Pi', 'Arduino', 'Kotlin'],
        year: 2026,
        repoUrl: 'https://github.com/N-VenZ13/robot-penyiram',
        image: '/images/projects/agribot.jpg',
        imageAlt: 'Wheeled watering robot next to a phone running its control app',
    },
    {
        id: 'smart-environment-monitor',
        title: 'Smart Environment Monitor',
        subtitle: 'ESP32 + Laravel API + Android app',
        description:
            'An ESP32 reads temperature and humidity and switches a lamp, fan and humidifier through relays. Readings go to a Laravel REST API and appear in an Android app built with Jetpack Compose.',
        categories: ['IoT', 'Backend'],
        tags: ['ESP32', 'Arduino C++', 'Laravel', 'MySQL', 'Kotlin', 'Jetpack Compose'],
        year: 2025,
        repoUrl: 'https://github.com/N-VenZ13/FullStackDhtApp',
        image: '/images/projects/smart-environment-monitor.png',
        imageAlt: 'Android app showing temperature and humidity gauges',
        context: 'Allbright Project',
    },
    {
        id: 'smart-electricity-monitor',
        title: 'Smart Electricity Monitor',
        subtitle: 'Power usage tracking and remote control',
        description:
            'An ESP32 with a PZEM-004T sensor measures voltage, current, power and kWh. A Laravel dashboard shows live charts and estimated cost, toggles a relay remotely and sends email alerts as usage nears a limit.',
        categories: ['IoT', 'Web Dev'],
        tags: ['ESP32', 'PZEM-004T', 'Arduino C++', 'Laravel', 'MySQL', 'Chart.js'],
        year: 2025,
        repoUrl: 'https://github.com/N-VenZ13/SistemMonitoringListrik',
        image: '/images/projects/smart-electricity-monitor.png',
        imageAlt: 'Electricity monitoring dashboard with voltage, current and power readings',
        context: 'Allbright Project',
    },
    {
        id: 'krsbi-robot',
        title: 'KRSBI-B Soccer Robot',
        subtitle: 'Wheeled soccer robot',
        description:
            'Led a 15-member team building a wheeled soccer robot. I programmed ball detection with YOLOv8, which sends the ball position to an Arduino that drives the robot.',
        categories: ['AI', 'IoT'],
        tags: ['Python', 'YOLOv8', 'Arduino C++'],
        year: 2025,
        repoUrl: 'https://github.com/N-VenZ13/KRSBI-B-Kirana-Sriwijaya',
        image: '/images/projects/krsbi-robot.svg',
        imageAlt: 'Pixel drawing of a wheeled soccer robot chasing a ball',
    },
];
