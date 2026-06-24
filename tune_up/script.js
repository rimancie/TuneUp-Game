// DOM refs
const gameField = document.getElementById('game-field');
const questionEl = document.getElementById('question');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('start-btn');
const menuTitle = document.getElementById('menu-title');
let questions = [];
let score = 0, lives = 3, gameActive = false, currentQIdx = 0;
let shuffledPool = [], poolIndex = 0, lastCategory = null, deferred = [];

// Mobile detection
const isMobile = window.matchMedia('(max-width: 480px)').matches;
const TARGET_FALL_DURATION = isMobile ? 8.25 : 5.25;

const baseQuestions = [
    // Math
    { q: "What is 2 + 2?", a: "4", o: ["3", "4", "5", "6"], category: "Math" },
    { q: "What is 10 × 10?", a: "100", o: ["50", "100", "200", "1000"], category: "Math" },
    { q: "What is 144 ÷ 12?", a: "12", o: ["10", "12", "14", "16"], category: "Math" },
    { q: "What is 7 × 8?", a: "56", o: ["48", "54", "56", "64"], category: "Math" },
    { q: "What is 25% of 200?", a: "50", o: ["25", "50", "75", "100"], category: "Math" },
    { q: "What is 3²?", a: "9", o: ["6", "9", "12", "15"], category: "Math" },
    { q: "What is √81?", a: "9", o: ["7", "8", "9", "10"], category: "Math" },
    { q: "What is 0.5 + 0.25?", a: "0.75", o: ["0.5", "0.75", "1", "1.25"], category: "Math" },
    { q: "What is 2⁵?", a: "32", o: ["16", "32", "64", "128"], category: "Math" },
    { q: "What is 99 + 1?", a: "100", o: ["99", "100", "101", "110"], category: "Math" },

    // Science
    { q: "What planet is known as the Red Planet?", a: "Mars", o: ["Venus", "Mars", "Jupiter", "Saturn"], category: "Science" },
    { q: "What is H₂O?", a: "Water", o: ["Hydrogen", "Water", "Helium", "Oxygen"], category: "Science" },
    { q: "What gas do plants absorb?", a: "CO₂", o: ["O₂", "N₂", "CO₂", "H₂"], category: "Science" },
    { q: "What is the speed of light?", a: "~300,000 km/s", o: ["~150,000 km/s", "~300,000 km/s", "~500,000 km/s", "~1,000,000 km/s"], category: "Science" },
    { q: "What force keeps us on the ground?", a: "Gravity", o: ["Magnetism", "Gravity", "Friction", "Inertia"], category: "Science" },
    { q: "What is the largest organ?", a: "Skin", o: ["Liver", "Brain", "Skin", "Heart"], category: "Science" },
    { q: "What planet has the most moons?", a: "Saturn", o: ["Jupiter", "Saturn", "Uranus", "Neptune"], category: "Science" },
    { q: "What is the chemical symbol for gold?", a: "Au", o: ["Ag", "Au", "Go", "Gd"], category: "Science" },
    { q: "How many bones in the human body?", a: "206", o: ["106", "206", "306", "406"], category: "Science" },
    { q: "What is the powerhouse of the cell?", a: "Mitochondria", o: ["Nucleus", "Ribosome", "Mitochondria", "Golgi"], category: "Science" },

    // Geography
    { q: "What is the largest continent?", a: "Asia", o: ["Africa", "Asia", "Europe", "America"], category: "Geography" },
    { q: "What is the longest river?", a: "Nile", o: ["Amazon", "Nile", "Mississippi", "Yangtze"], category: "Geography" },
    { q: "What is the smallest country?", a: "Vatican City", o: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"], category: "Geography" },
    { q: "What desert is the largest?", a: "Antarctic", o: ["Sahara", "Gobi", "Antarctic", "Arabian"], category: "Geography" },
    { q: "What ocean is the deepest?", a: "Pacific", o: ["Atlantic", "Indian", "Pacific", "Arctic"], category: "Geography" },
    { q: "What is the capital of Japan?", a: "Tokyo", o: ["Seoul", "Tokyo", "Beijing", "Bangkok"], category: "Geography" },
    { q: "What mountain is the tallest?", a: "Everest", o: ["K2", "Everest", "Denali", "Kilimanjaro"], category: "Geography" },
    { q: "What is the largest lake?", a: "Caspian Sea", o: ["Superior", "Caspian Sea", "Victoria", "Baikal"], category: "Geography" },
    { q: "How many continents are there?", a: "7", o: ["5", "6", "7", "8"], category: "Geography" },
    { q: "What country has the most people?", a: "India", o: ["China", "India", "USA", "Indonesia"], category: "Geography" },

    // History
    { q: "Who painted the Mona Lisa?", a: "Da Vinci", o: ["Michelangelo", "Da Vinci", "Raphael", "Donatello"], category: "History" },
    { q: "What year did WW2 end?", a: "1945", o: ["1944", "1945", "1946", "1947"], category: "History" },
    { q: "Who was the first US president?", a: "Washington", o: ["Adams", "Jefferson", "Washington", "Lincoln"], category: "History" },
    { q: "What ancient wonder was in Babylon?", a: "Hanging Gardens", o: ["Colossus", "Hanging Gardens", "Pyramid", "Lighthouse"], category: "History" },
    { q: "What empire built the Colosseum?", a: "Roman", o: ["Greek", "Roman", "Egyptian", "Persian"], category: "History" },
    { q: "What ship sank in 1912?", a: "Titanic", o: ["Lusitania", "Titanic", "Britannic", "Andrea Doria"], category: "History" },
    { q: "Who wrote the Declaration of Independence?", a: "Jefferson", o: ["Franklin", "Jefferson", "Adams", "Hamilton"], category: "History" },
    { q: "What wall divided Berlin?", a: "Berlin Wall", o: ["Great Wall", "Berlin Wall", "Hadrian's Wall", "Western Wall"], category: "History" },
    { q: "What civilization built Machu Picchu?", a: "Inca", o: ["Maya", "Aztec", "Inca", "Olmec"], category: "History" },

    // Riddles
    { q: "What has keys but can't open locks?", a: "A piano", o: ["A map", "A piano", "A bat", "A book"], category: "Riddles" },
    { q: "What gets wetter the more it dries?", a: "A towel", o: ["A sponge", "A towel", "A mop", "A cloth"], category: "Riddles" },
    { q: "What can travel around the world while staying in a corner?", a: "A stamp", o: ["A stamp", "A coin", "A ball", "A bird"], category: "Riddles" },
    { q: "What has a head and a tail but no body?", a: "A coin", o: ["A coin", "A snake", "A pin", "A arrow"], category: "Riddles" },
    { q: "What building has the most stories?", a: "A library", o: ["A skyscraper", "A library", "A museum", "A castle"], category: "Riddles" },
    { q: "What can you break even if you never pick it up?", a: "A promise", o: ["A glass", "A promise", "A record", "A bone"], category: "Riddles" },
    { q: "What has many teeth but can't bite?", a: "A comb", o: ["A saw", "A comb", "A zipper", "A fork"], category: "Riddles" },
    { q: "What runs all around a yard but never moves?", a: "A fence", o: ["A fence", "A path", "A river", "A wall"], category: "Riddles" },
    { q: "What can fill a room but takes no space?", a: "Light", o: ["Air", "Light", "Sound", "Smell"], category: "Riddles" },
    { q: "What has one eye but can't see?", a: "A needle", o: ["A needle", "A camera", "A storm", "A potato"], category: "Riddles" },

    // Final Stretch
    { q: "What is the only even prime number?", a: "2", o: ["2", "4", "6", "8"], category: "Final Stretch" },
    { q: "What element is needed for fire?", a: "Oxygen", o: ["Nitrogen", "Oxygen", "Hydrogen", "Carbon"], category: "Final Stretch" },
    { q: "What is the hardest natural substance?", a: "Diamond", o: ["Gold", "Iron", "Diamond", "Quartz"], category: "Final Stretch" },
    { q: "What planet rotates backwards?", a: "Venus", o: ["Mars", "Venus", "Uranus", "Neptune"], category: "Final Stretch" },
    { q: "What is the largest mammal?", a: "Blue whale", o: ["Elephant", "Blue whale", "Giraffe", "Hippo"], category: "Final Stretch" },
    { q: "What is the most abundant gas in the atmosphere?", a: "Nitrogen", o: ["Oxygen", "Nitrogen", "CO₂", "Argon"], category: "Final Stretch" },
    { q: "What is the smallest prime number?", a: "2", o: ["1", "2", "3", "5"], category: "Final Stretch" },
    { q: "What is the freezing point of water in °C?", a: "0", o: ["-1", "0", "1", "32"], category: "Final Stretch" },
    { q: "What is the boiling point of water in °C?", a: "100", o: ["50", "100", "212", "200"], category: "Final Stretch" },
    { q: "Color of an emerald?", a: "Green", o: ["Red", "Green", "Blue", "Yellow"], category: "Final Stretch" },

    // Geography
    { q: "Capital of Italy?", a: "Rome", o: ["Venice", "Florence", "Rome", "Milan"] },
    { q: "Capital of Germany?", a: "Berlin", o: ["Munich", "Berlin", "Frankfurt", "Hamburg"] },
    { q: "Capital of Spain?", a: "Madrid", o: ["Barcelona", "Seville", "Madrid", "Valencia"] },
    { q: "Capital of Canada?", a: "Ottawa", o: ["Toronto", "Vancouver", "Ottawa", "Montreal"] },
    { q: "Capital of Australia?", a: "Canberra", o: ["Sydney", "Melbourne", "Perth", "Canberra"] },
    { q: "Capital of Brazil?", a: "Brasilia", o: ["Rio", "Sao Paulo", "Brasilia", "Salvador"] },
    { q: "Capital of Egypt?", a: "Cairo", o: ["Cairo", "Alexandria", "Giza", "Luxor"] },
    { q: "Capital of Russia?", a: "Moscow", o: ["St. Petersburg", "Moscow", "Kazan", "Novosibirsk"] },
    { q: "Capital of China?", a: "Beijing", o: ["Shanghai", "Beijing", "Guangzhou", "Shenzhen"] },
    { q: "Capital of India?", a: "New Delhi", o: ["Mumbai", "New Delhi", "Bangalore", "Kolkata"] },
    { q: "Longest river in the world?", a: "Nile", o: ["Amazon", "Nile", "Yangtze", "Mississippi"] },
    { q: "Highest mountain above sea level?", a: "Everest", o: ["K2", "Everest", "Fuji", "Kilimanjaro"] },
    { q: "Which country has the most islands?", a: "Sweden", o: ["Norway", "Sweden", "Philippines", "Indonesia"] },
    { q: "Smallest country in the world?", a: "Vatican City", o: ["Monaco", "Nauru", "Vatican City", "San Marino"] },
    { q: "Deepest point in the ocean?", a: "Mariana Trench", o: ["Java Trench", "Mariana Trench", "Tonga Trench", "Puerto Rico Trench"] },
    { q: "Country with the largest population?", a: "India", o: ["China", "USA", "India", "Indonesia"] },
    { q: "Which desert is the largest?", a: "Antarctic", o: ["Sahara", "Gobi", "Antarctic", "Arabian"] },
    { q: "Capital of South Korea?", a: "Seoul", o: ["Busan", "Incheon", "Seoul", "Daegu"] },
    { q: "In which country is the Eiffel Tower?", a: "France", o: ["Italy", "Germany", "France", "UK"] },
    { q: "Capital of Thailand?", a: "Bangkok", o: ["Phuket", "Bangkok", "Chiang Mai", "Pattaya"] },

    // Science
    { q: "Chemical symbol for Water?", a: "H2O", o: ["HO2", "H2O", "O2H", "H2O2"] },
    { q: "Which gas do humans breathe out?", a: "Carbon Dioxide", o: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"] },
    { q: "Closest star to Earth?", a: "Sun", o: ["Alpha Centauri", "Sun", "Sirius", "Proxima Centauri"] },
    { q: "How many planets are in our solar system?", a: "8", o: ["7", "8", "9", "10"] },
    { q: "Hardest natural substance?", a: "Diamond", o: ["Gold", "Iron", "Diamond", "Quartz"] },
    { q: "What is the center of an atom called?", a: "Nucleus", o: ["Electron", "Nucleus", "Proton", "Neutron"] },
    { q: "Which organ pumps blood?", a: "Heart", o: ["Lungs", "Brain", "Heart", "Liver"] },
    { q: "Chemical symbol for Iron?", a: "Fe", o: ["Ir", "Fe", "In", "Au"] },
    { q: "Planet known as the 'Morning Star'?", a: "Venus", o: ["Mars", "Venus", "Jupiter", "Mercury"] },
    { q: "Speed of light is approx?", a: "300,000 km/s", o: ["150,000 km/s", "300,000 km/s", "500,000 km/s", "1m km/s"] },
    { q: "Study of plants is called?", a: "Botany", o: ["Zoology", "Botany", "Geology", "Biology"] },
    { q: "Who discovered Gravity?", a: "Newton", o: ["Einstein", "Newton", "Galileo", "Tesla"] },
    { q: "Which blood type is universal?", a: "O-", o: ["A+", "B-", "AB+", "O-"] },
    { q: "Most abundant gas in atmosphere?", a: "Nitrogen", o: ["Oxygen", "Nitrogen", "Argon", "Carbon Dioxide"] },
    { q: "Unit of electrical resistance?", a: "Ohm", o: ["Volt", "Ampere", "Ohm", "Watt"] },
    { q: "Which planet has rings?", a: "Saturn", o: ["Mars", "Earth", "Saturn", "Venus"] },
    { q: "The 'Master Gland' of the body?", a: "Pituitary", o: ["Thyroid", "Adrenal", "Pituitary", "Pancreas"] },
    { q: "Normal human body temp (C)?", a: "37", o: ["35", "37", "39", "40"] },
    { q: "Sound travels fastest in...?", a: "Solids", o: ["Air", "Water", "Solids", "Vacuum"] },
    { q: "What is the sun mostly made of?", a: "Hydrogen", o: ["Helium", "Hydrogen", "Oxygen", "Iron"] },

    // History
    { q: "Year WWI started?", a: "1914", o: ["1912", "1914", "1918", "1939"] },
    { q: "Who was the first US President?", a: "Washington", o: ["Lincoln", "Washington", "Jefferson", "Adams"] },
    { q: "Invention of the lightbulb?", a: "Edison", o: ["Tesla", "Edison", "Bell", "Ford"] },
    { q: "Which empire built the Colosseum?", a: "Roman", o: ["Greek", "Roman", "Egyptian", "Persian"] },
    { q: "Year of the French Revolution?", a: "1789", o: ["1776", "1789", "1804", "1812"] },
    { q: "Who wrote 'Romeo and Juliet'?", a: "Shakespeare", o: ["Dickens", "Shakespeare", "Homer", "Twain"] },
    { q: "First woman to win Nobel Prize?", a: "Marie Curie", o: ["Rosa Parks", "Marie Curie", "Florence Nightingale", "Mother Teresa"] },
    { q: "Ancient civilization of pyramids?", a: "Egyptians", o: ["Mayans", "Aztecs", "Egyptians", "Romans"] },
    { q: "Year the Berlin Wall fell?", a: "1989", o: ["1987", "1989", "1991", "1993"] },
    { q: "Who was called the Iron Lady?", a: "Thatcher", o: ["Merkel", "Thatcher", "Gandhi", "Queen Victoria"] },
    { q: "First person to fly across Atlantic?", a: "Lindbergh", o: ["Earhart", "Lindbergh", "Wright Brothers", "Yeager"] },
    { q: "Which city was the Titanic from?", a: "Belfast", o: ["London", "Southampton", "Belfast", "Liverpool"] },
    { q: "Discovery of Penicillin?", a: "Fleming", o: ["Pasteur", "Fleming", "Lister", "Salk"] },
    { q: "Leader of the Mongols?", a: "Genghis Khan", o: ["Kublai Khan", "Genghis Khan", "Attila", "Alexander"] },
    { q: "Year WWII ended?", a: "1945", o: ["1943", "1945", "1948", "1950"] },
    { q: "Who founded Microsoft?", a: "Bill Gates", o: ["Steve Jobs", "Bill Gates", "Mark Zuckerberg", "Jeff Bezos"] },
    { q: "Where was Democracy born?", a: "Athens", o: ["Rome", "Athens", "Paris", "London"] },
    { q: "The Black Death was caused by...?", a: "Plague", o: ["Flu", "Smallpox", "Plague", "Cholera"] },
    { q: "American Civil War end year?", a: "1865", o: ["1860", "1865", "1870", "1875"] },
    { q: "Who invented the telephone?", a: "Graham Bell", o: ["Edison", "Graham Bell", "Marconi", "Morse"] },

    // Math & Logic
    { q: "12 * 12 = ?", a: "144", o: ["124", "134", "144", "154"] },
    { q: "Square root of 81?", a: "9", o: ["7", "8", "9", "10"] },
    { q: "How many degrees in a triangle?", a: "180", o: ["90", "180", "270", "360"] },
    { q: "What is 100 / 4?", a: "25", o: ["20", "25", "30", "40"] },
    { q: "Next number: 2, 4, 8, 16...?", a: "32", o: ["20", "24", "32", "64"] },
    { q: "Angles in a circle?", a: "360", o: ["180", "240", "360", "720"] },
    { q: "Result of 50 - 15 * 2?", a: "20", o: ["70", "20", "35", "5"] },
    { q: "Sides in a Hexagon?", a: "6", o: ["5", "6", "7", "8"] },
    { q: "Roman numeral for 50?", a: "L", o: ["C", "D", "L", "X"] },
    { q: "Square of 15?", a: "225", o: ["200", "215", "225", "250"] },
    { q: "Which is a prime number?", a: "23", o: ["21", "23", "25", "27"] },
    { q: "If A=1, B=2, what is C+D?", a: "7", o: ["5", "6", "7", "8"] },
    { q: "Binary for 2?", a: "10", o: ["01", "10", "11", "00"] },
    { q: "How many seconds in an hour?", a: "3600", o: ["60", "1200", "3600", "6000"] },
    { q: "Half of a quarter of 80?", a: "10", o: ["5", "10", "20", "40"] },
    { q: "How many zeros in a million?", a: "6", o: ["5", "6", "7", "9"] },
    { q: "Sum of angles in a square?", a: "360", o: ["180", "240", "360", "720"] },
    { q: "What is 99 - 13?", a: "86", o: ["76", "86", "89", "96"] },
    { q: "Value of 3 cubed?", a: "27", o: ["9", "18", "27", "81"] },
    { q: "Smallest 2-digit prime?", a: "11", o: ["10", "11", "13", "17"] },

    // Nature & Animals
    { q: "Largest mammal?", a: "Blue Whale", o: ["Elephant", "Blue Whale", "Giraffe", "Shark"] },
    { q: "Bird that cannot fly?", a: "Ostrich", o: ["Eagle", "Ostrich", "Hawk", "Parrot"] },
    { q: "Group of lions is called?", a: "Pride", o: ["Pack", "Herd", "Pride", "Flock"] },
    { q: "What do pandas eat?", a: "Bamboo", o: ["Leaves", "Bamboo", "Fruit", "Meat"] },
    { q: "Only mammal that can fly?", a: "Bat", o: ["Eagle", "Bat", "Flying Squirrel", "Owl"] },
    { q: "A baby frog is called...?", a: "Tadpole", o: ["Fry", "Tadpole", "Joey", "Cub"] },
    { q: "How many legs does a spider have?", a: "8", o: ["6", "8", "10", "12"] },
    { q: "Largest land animal?", a: "Elephant", o: ["Rhino", "Elephant", "Hippo", "Giraffe"] },
    { q: "What animal is the King of Jungle?", a: "Lion", o: ["Tiger", "Lion", "Leopard", "Gorilla"] },
    { q: "Cold-blooded animal?", a: "Snake", o: ["Dog", "Cat", "Snake", "Bird"] },
    { q: "Which bird symbolises peace?", a: "Dove", o: ["Eagle", "Owl", "Dove", "Swan"] },
    { q: "Can camels store water in humps?", a: "No", o: ["Yes", "No", "Maybe", "Only in summer"] },
    { q: "Fastest fish in the ocean?", a: "Sailfish", o: ["Shark", "Tuna", "Sailfish", "Marlin"] },
    { q: "How many hearts does an octopus have?", a: "3", o: ["1", "2", "3", "4"] },
    { q: "Smallest bird in the world?", a: "Hummingbird", o: ["Sparrow", "Hummingbird", "Robin", "Finch"] },
    { q: "What color is a polar bear's skin?", a: "Black", o: ["White", "Pink", "Black", "Brown"] },
    { q: "An animal that eats both meat/plants?", a: "Omnivore", o: ["Herbivore", "Carnivore", "Omnivore", "Insectivore"] },
    { q: "Honey comes from...?", a: "Bees", o: ["Ants", "Bees", "Wasps", "Flies"] },
    { q: "Study of insects?", a: "Entomology", o: ["Zoology", "Biology", "Entomology", "Ecology"] },
    { q: "A female horse is a...?", a: "Mare", o: ["Stallion", "Mare", "Foal", "Colt"] },

    // General Knowledge
    { q: "Which language has most speakers?", a: "English", o: ["Chinese", "Spanish", "English", "Hindi"] },
    { q: "Currency of UK?", a: "Pound", o: ["Euro", "Dollar", "Pound", "Franc"] },
    { q: "Highest grossing movie ever?", a: "Avatar", o: ["Endgame", "Avatar", "Titanic", "Star Wars"] },
    { q: "First color in a rainbow?", a: "Red", o: ["Violet", "Red", "Blue", "Green"] },
    { q: "What is the largest organ?", a: "Skin", o: ["Liver", "Skin", "Lungs", "Brain"] },
    { q: "Which month has 28 days?", a: "All of them", o: ["February", "January", "March", "All of them"] },
    { q: "Color of a sapphire?", a: "Blue", o: ["Red", "Blue", "Green", "Yellow"] },
    { q: "How many strings on a violin?", a: "4", o: ["3", "4", "5", "6"] },
    { q: "National sport of Japan?", a: "Sumo", o: ["Karate", "Sumo", "Judo", "Baseball"] },
    { q: "Which planet is 'Earth's Twin'?", a: "Venus", o: ["Mars", "Venus", "Mercury", "Neptune"] },
    { q: "How many player in a soccer team?", a: "11", o: ["9", "10", "11", "12"] },
    { q: "Main ingredient in glass?", a: "Sand", o: ["Clay", "Sand", "Metal", "Plastic"] },
    { q: "Which is a vowel?", a: "E", o: ["B", "C", "D", "E"] },
    { q: "What is a 'Baker's Dozen'?", a: "13", o: ["11", "12", "13", "14"] },
    { q: "Longest bone in human body?", a: "Femur", o: ["Spine", "Femur", "Humerus", "Tibia"] },
    { q: "Which country invented Tea?", a: "China", o: ["India", "China", "UK", "Japan"] },
    { q: "How many months have 31 days?", a: "7", o: ["5", "6", "7", "8"] },
    { q: "What do you call a group of crows?", a: "Murder", o: ["Flock", "Murder", "Pack", "School"] },
    { q: "Capital of New York state?", a: "Albany", o: ["NYC", "Albany", "Buffalo", "Rochester"] },
    { q: "Which fruit is 'Forbidden' in Eden?", a: "Apple", o: ["Pear", "Apple", "Peach", "Fig"] },

    // Technology & Pop Culture
    { q: "Who founded Apple?", a: "Steve Jobs", o: ["Bill Gates", "Steve Jobs", "Elon Musk", "Jeff Bezos"] },
    { q: "First social media site?", a: "SixDegrees", o: ["Facebook", "MySpace", "SixDegrees", "Friendster"] },
    { q: "Search engine 'Don't be evil'?", a: "Google", o: ["Yahoo", "Bing", "Google", "AOL"] },
    { q: "Creator of Facebook?", a: "Zuckerberg", o: ["Dorsey", "Zuckerberg", "Musk", "Gates"] },
    { q: "What does 'WWW' stand for?", a: "World Wide Web", o: ["Wide World Web", "World Wide Web", "Web World Wide", "World Web Wide"] },
    { q: "Operating system by Google?", a: "Android", o: ["iOS", "Windows", "Android", "Linux"] },
    { q: "Company that made the iPhone?", a: "Apple", o: ["Samsung", "Apple", "Google", "Nokia"] },
    { q: "What is the CPU often called?", a: "Brain", o: ["Heart", "Brain", "Memory", "Storage"] },
    { q: "Unit of computer data storage?", a: "Byte", o: ["Bit", "Byte", "Watt", "Volt"] },
    { q: "Which app uses a blue bird?", a: "Twitter", o: ["Twitter", "Facebook", "Skype", "LinkedIN"] },
    { q: "Who is the 'King of Pop'?", a: "Jackson", o: ["Elvis", "Jackson", "Prince", "Bowie"] },
    { q: "The lead singer of Queen?", a: "Mercury", o: ["Mercury", "Lennon", "Jagger", "Plant"] },
    { q: "Highest grossing game console?", a: "PS2", o: ["Wii", "PS2", "GameBoy", "Switch"] },
    { q: "Superhero with a hammer?", a: "Thor", o: ["Hulk", "Thor", "Iron Man", "Batman"] },
    { q: "Spider-man's real name?", a: "Peter Parker", o: ["Bruce Wayne", "Peter Parker", "Tony Stark", "Clark Kent"] },
    { q: "Which planet is Superman from?", a: "Krypton", o: ["Mars", "Krypton", "Venus", "Zenn-La"] },
    { q: "Wizarding school in Harry Potter?", a: "Hogwarts", o: ["Oxford", "Hogwarts", "Camelot", "Narnia"] },
    { q: "Who is '007'?", a: "James Bond", o: ["Jason Bourne", "James Bond", "Ethan Hunt", "Jack Reacher"] },
    { q: "The 'Friendly Neighborhood' hero?", a: "Spider-Man", o: ["Spider-Man", "Superman", "Flash", "Ant-Man"] },
    { q: "First Disney feature film?", a: "Snow White", o: ["Mickey Mouse", "Pinocchio", "Snow White", "Bambi"] },

    // Misc Logic & Knowledge
    { q: "What gets wetter as it dries?", a: "Towel", o: ["Sponge", "Water", "Towel", "Rain"] },
    { q: "What has a neck but no head?", a: "Bottle", o: ["Snake", "Bottle", "Shirt", "Guitar"] },
    { q: "Which word is spelled wrong?", a: "Wrong", o: ["Correct", "Right", "Wrong", "Mistake"] },
    { q: "How many faces on a cube?", a: "6", o: ["4", "6", "8", "12"] },
    { q: "A century is how many years?", a: "100", o: ["10", "50", "100", "1000"] },
    { q: "Primary colors?", a: "RYB", o: ["RGB", "RYB", "CMY", "BW"] },
    { q: "Opposite of 'Arrival'?", a: "Departure", o: ["Exit", "Departure", "Stay", "Ending"] },
    { q: "Does sound travel in vacuum?", a: "No", o: ["Yes", "No", "Only if loud", "Sometimes"] },
    { q: "Fastest planet rotation?", a: "Jupiter", o: ["Earth", "Mars", "Jupiter", "Saturn"] },
    { q: "What has keys but no locks?", a: "Piano", o: ["Door", "Car", "Piano", "Treasure"] },
    { q: "Shape of a stop sign?", a: "Octagon", o: ["Hexagon", "Octagon", "Square", "Pentagon"] },
    { q: "Does the sun rise in West?", a: "No", o: ["Yes", "No", "Only in Winter", "Never"] },
    { q: "Which is heavier: Lead or Gold?", a: "Gold", o: ["Lead", "Gold", "Iron", "Same"] },
    { q: "How many legs on a centipede?", a: "Varies", o: ["100", "50", "Varies", "80"] },
    { q: "Official language of Brazil?", a: "Portuguese", o: ["Spanish", "Portuguese", "French", "English"] },
    { q: "Highest poker hand?", a: "Royal Flush", o: ["Full House", "Royal Flush", "Four Kind", "Straight"] },
    { q: "Is a tomato a fruit?", a: "Yes", o: ["Yes", "No", "Only in cooking", "Maybe"] },
    { q: "What has many teeth but no bite?", a: "Comb", o: ["Saw", "Comb", "Gear", "Key"] },
    { q: "Leap year occurs every...?", a: "4 years", o: ["2 years", "4 years", "5 years", "10 years"] },
    { q: "The 'City of Love'?", a: "Paris", o: ["Rome", "Paris", "Venice", "New York"] },

    // Final Stretch (Mixed)
    { q: "Symbol for Silver?", a: "Ag", o: ["Si", "Ag", "Au", "Sl"] },
    { q: "Capital of Greece?", a: "Athens", o: ["Sparta", "Athens", "Crete", "Thessaloniki"] },
    { q: "First element in periodic table?", a: "Hydrogen", o: ["Helium", "Oxygen", "Hydrogen", "Carbon"] },
    { q: "Which ocean is 'S' shaped?", a: "Atlantic", o: ["Pacific", "Atlantic", "Indian", "Arctic"] },
    { q: "Inventors of the airplane?", a: "Wright Bros", o: ["Ford", "Wright Bros", "Edison", "Da Vinci"] },
    { q: "Language of Rome?", a: "Latin", o: ["Italian", "Greek", "Latin", "French"] },
    { q: "Largest bird in existence?", a: "Ostrich", o: ["Emu", "Ostrich", "Eagle", "Condor"] },
    { q: "The 'Eternal City'?", a: "Rome", o: ["Athens", "Rome", "Jerusalem", "Cairo"] },
    { q: "Planet with the Great Red Spot?", a: "Jupiter", o: ["Mars", "Jupiter", "Saturn", "Neptune"] },
    { q: "Who painted the Sistine Chapel?", a: "Michelangelo", o: ["Da Vinci", "Michelangelo", "Raphael", "Donatello"] },
    { q: "Number of days in a year?", a: "365", o: ["360", "364", "365", "366"] },
    { q: "Which part of plant is potato?", a: "Stem/Tuber", o: ["Root", "Fruit", "Stem/Tuber", "Seed"] },
    { q: "Currency of European Union?", a: "Euro", o: ["Franc", "Mark", "Euro", "Pound"] },
    { q: "World's most famous detective?", a: "Holmes", o: ["Poirot", "Holmes", "Bond", "Lupin"] },
    { q: "Smallest bone in body?", a: "Stapes", o: ["Femur", "Stapes", "Rib", "Skull"] },
    { q: "Largest state in USA?", a: "Alaska", o: ["Texas", "California", "Alaska", "Florida"] },
    { q: "Primary colors of light?", a: "RGB", o: ["RGB", "RYB", "CMY", "BW"] },
    { q: "How many years in a millennium?", a: "1000", o: ["100", "500", "1000", "10000"] },
    { q: "Is the moon a planet?", a: "No", o: ["Yes", "No", "Sometimes", "Maybe"] },
    { q: "Color of an emerald?", a: "Green", o: ["Red", "Green", "Blue", "Yellow"] },

    // === 80 NEW QUESTIONS (added by user) ===

    // Math
    { q: "What is 17 × 13?", a: "221", o: ["211", "221", "231", "213"], category: "Math" },
    { q: "What is 2⁸?", a: "256", o: ["128", "256", "512", "64"], category: "Math" },
    { q: "What is 15% of 360?", a: "54", o: ["45", "54", "60", "36"], category: "Math" },
    { q: "What is √169?", a: "13", o: ["11", "12", "13", "14"], category: "Math" },
    { q: "What is the sum of interior angles of a pentagon?", a: "540°", o: ["360°", "450°", "540°", "720°"], category: "Math" },
    { q: "What is 1001 - 357?", a: "644", o: ["634", "644", "654", "664"], category: "Math" },
    { q: "What is 7³?", a: "343", o: ["147", "243", "343", "443"], category: "Math" },
    { q: "What is the LCM of 4 and 6?", a: "12", o: ["8", "10", "12", "24"], category: "Math" },
    { q: "What is 40% of 250?", a: "100", o: ["80", "90", "100", "110"], category: "Math" },
    { q: "How many sides does a dodecagon have?", a: "12", o: ["10", "11", "12", "13"], category: "Math" },

    // Science
    { q: "What is the atomic number of carbon?", a: "6", o: ["4", "6", "8", "12"], category: "Science" },
    { q: "Which planet has the longest day?", a: "Venus", o: ["Mercury", "Venus", "Mars", "Jupiter"], category: "Science" },
    { q: "What type of bond holds water molecules together?", a: "Hydrogen bond", o: ["Ionic bond", "Covalent bond", "Hydrogen bond", "Metallic bond"], category: "Science" },
    { q: "What is the half-life concept used in?", a: "Radioactive decay", o: ["Chemical reactions", "Radioactive decay", "Photosynthesis", "Osmosis"], category: "Science" },
    { q: "Which part of the brain controls balance?", a: "Cerebellum", o: ["Cerebrum", "Medulla", "Cerebellum", "Thalamus"], category: "Science" },
    { q: "What is Avogadro's number?", a: "6.022 × 10²³", o: ["6.022 × 10²¹", "6.022 × 10²²", "6.022 × 10²³", "6.022 × 10²⁴"], category: "Science" },
    { q: "What is the SI unit of pressure?", a: "Pascal", o: ["Newton", "Pascal", "Bar", "Joule"], category: "Science" },
    { q: "What particle has no charge in an atom?", a: "Neutron", o: ["Proton", "Electron", "Neutron", "Photon"], category: "Science" },
    { q: "What organ produces insulin?", a: "Pancreas", o: ["Liver", "Kidney", "Pancreas", "Spleen"], category: "Science" },
    { q: "What is the chemical formula for table salt?", a: "NaCl", o: ["KCl", "NaCl", "CaCl₂", "NaF"], category: "Science" },

    // Geography
    { q: "What is the capital of New Zealand?", a: "Wellington", o: ["Auckland", "Wellington", "Christchurch", "Dunedin"], category: "Geography" },
    { q: "What is the capital of Argentina?", a: "Buenos Aires", o: ["Santiago", "Lima", "Buenos Aires", "Bogotá"], category: "Geography" },
    { q: "Which river flows through Baghdad?", a: "Tigris", o: ["Euphrates", "Tigris", "Nile", "Jordan"], category: "Geography" },
    { q: "What country does Greenland belong to?", a: "Denmark", o: ["Norway", "Iceland", "Denmark", "Canada"], category: "Geography" },
    { q: "Which African country has the most pyramids?", a: "Sudan", o: ["Egypt", "Sudan", "Ethiopia", "Libya"], category: "Geography" },
    { q: "What is the capital of Pakistan?", a: "Islamabad", o: ["Karachi", "Lahore", "Islamabad", "Peshawar"], category: "Geography" },
    { q: "Which US state is closest to Russia?", a: "Alaska", o: ["Hawaii", "Alaska", "Maine", "Washington"], category: "Geography" },
    { q: "What is the tallest waterfall in the world?", a: "Angel Falls", o: ["Niagara Falls", "Angel Falls", "Victoria Falls", "Iguazu Falls"], category: "Geography" },
    { q: "Which country has the most time zones?", a: "France", o: ["Russia", "USA", "France", "China"], category: "Geography" },
    { q: "What is the capital of Turkey?", a: "Ankara", o: ["Istanbul", "Ankara", "Izmir", "Bursa"], category: "Geography" },

    // History
    { q: "Which ancient wonder was at Alexandria?", a: "Lighthouse", o: ["Library", "Lighthouse", "Colossus", "Temple"], category: "History" },
    { q: "Who was the first female Prime Minister of the UK?", a: "Thatcher", o: ["Blair", "Thatcher", "Major", "Heath"], category: "History" },
    { q: "What year did the first moon landing occur?", a: "1969", o: ["1965", "1967", "1969", "1971"], category: "History" },
    { q: "Who built the first steam engine?", a: "Watt", o: ["Watt", "Stephenson", "Edison", "Brunel"], category: "History" },
    { q: "Which country was Napoleon Bonaparte from?", a: "Corsica/France", o: ["France", "Corsica/France", "Italy", "Spain"], category: "History" },
    { q: "What was the first country to give women the vote?", a: "New Zealand", o: ["Australia", "USA", "New Zealand", "UK"], category: "History" },
    { q: "Who was the last Tsar of Russia?", a: "Nicholas II", o: ["Alexander III", "Nicholas II", "Peter the Great", "Ivan IV"], category: "History" },
    { q: "What city was the Roman Empire's capital in its final years?", a: "Constantinople", o: ["Rome", "Athens", "Constantinople", "Alexandria"], category: "History" },
    { q: "What year was the Magna Carta signed?", a: "1215", o: ["1066", "1215", "1315", "1415"], category: "History" },
    { q: "Who commanded the Allied forces on D-Day?", a: "Eisenhower", o: ["Patton", "Churchill", "Eisenhower", "MacArthur"], category: "History" },

    // Nature & Animals
    { q: "How long is an elephant's pregnancy?", a: "22 months", o: ["9 months", "12 months", "18 months", "22 months"], category: "Nature" },
    { q: "What is a group of flamingos called?", a: "Flamboyance", o: ["Flock", "Colony", "Flamboyance", "Pride"], category: "Nature" },
    { q: "Which animal has the longest lifespan?", a: "Greenland shark", o: ["Tortoise", "Greenland shark", "Bowhead whale", "Koi fish"], category: "Nature" },
    { q: "How many eyes does a bee have?", a: "5", o: ["2", "3", "4", "5"], category: "Nature" },
    { q: "What is the loudest animal on Earth?", a: "Sperm whale", o: ["Blue whale", "Howler monkey", "Lion", "Sperm whale"], category: "Nature" },
    { q: "Which bird has the largest wingspan?", a: "Wandering albatross", o: ["Condor", "Eagle", "Wandering albatross", "Pelican"], category: "Nature" },
    { q: "What is a group of jellyfish called?", a: "Smack", o: ["Pod", "School", "Swarm", "Smack"], category: "Nature" },
    { q: "How many chambers does a cow's stomach have?", a: "4", o: ["2", "3", "4", "5"], category: "Nature" },
    { q: "Which animal never drinks water?", a: "Kangaroo rat", o: ["Camel", "Koala", "Kangaroo rat", "Gecko"], category: "Nature" },
    { q: "What percentage of their lives do cats spend sleeping?", a: "70%", o: ["40%", "50%", "60%", "70%"], category: "Nature" },

    // Technology
    { q: "What does 'HTTP' stand for?", a: "HyperText Transfer Protocol", o: ["HyperText Transfer Protocol", "High Tech Text Protocol", "Hybrid Transfer Text Process", "HyperText Transmission Protocol"], category: "Technology" },
    { q: "Who invented the World Wide Web?", a: "Tim Berners-Lee", o: ["Bill Gates", "Tim Berners-Lee", "Vint Cerf", "Steve Jobs"], category: "Technology" },
    { q: "What programming language was created by Guido van Rossum?", a: "Python", o: ["Java", "Ruby", "Python", "Perl"], category: "Technology" },
    { q: "What does 'GPU' stand for?", a: "Graphics Processing Unit", o: ["General Processing Unit", "Graphics Processing Unit", "Graphic Power Unit", "Grid Processing Unit"], category: "Technology" },
    { q: "Which company developed the Java language?", a: "Sun Microsystems", o: ["Microsoft", "IBM", "Sun Microsystems", "Oracle"], category: "Technology" },
    { q: "What is the most widely used database language?", a: "SQL", o: ["Python", "SQL", "Java", "XML"], category: "Technology" },
    { q: "In what year was the first iPhone released?", a: "2007", o: ["2005", "2006", "2007", "2008"], category: "Technology" },
    { q: "What does 'RAM' stand for?", a: "Random Access Memory", o: ["Read Access Memory", "Random Access Memory", "Read and Manage", "Rapid Action Memory"], category: "Technology" },
    { q: "Which company owns YouTube?", a: "Google", o: ["Meta", "Amazon", "Google", "Microsoft"], category: "Technology" },
    { q: "What is the binary representation of 10?", a: "1010", o: ["1001", "1010", "1100", "0101"], category: "Technology" },

    // Literature & Arts
    { q: "Who wrote '1984'?", a: "Orwell", o: ["Huxley", "Orwell", "Kafka", "Bradbury"], category: "Literature" },
    { q: "Who wrote 'Don Quixote'?", a: "Cervantes", o: ["Lope de Vega", "Cervantes", "Dante", "Voltaire"], category: "Literature" },
    { q: "What nationality was Beethoven?", a: "German", o: ["Austrian", "German", "French", "Czech"], category: "Literature" },
    { q: "Who painted 'The Starry Night'?", a: "Van Gogh", o: ["Monet", "Picasso", "Van Gogh", "Renoir"], category: "Literature" },
    { q: "What is Shakespeare's longest play?", a: "Hamlet", o: ["Macbeth", "Othello", "Hamlet", "King Lear"], category: "Literature" },
    { q: "Who wrote 'The Great Gatsby'?", a: "Fitzgerald", o: ["Hemingway", "Steinbeck", "Fitzgerald", "Faulkner"], category: "Literature" },
    { q: "Which artist cut off his own ear?", a: "Van Gogh", o: ["Picasso", "Dali", "Van Gogh", "Gauguin"], category: "Literature" },
    { q: "Who composed 'The Four Seasons'?", a: "Vivaldi", o: ["Bach", "Mozart", "Vivaldi", "Handel"], category: "Literature" },
    { q: "What novel features the character Atticus Finch?", a: "To Kill a Mockingbird", o: ["Of Mice and Men", "To Kill a Mockingbird", "The Color Purple", "Go Set a Watchman"], category: "Literature" },
    { q: "Who sculpted 'David'?", a: "Michelangelo", o: ["Da Vinci", "Rodin", "Michelangelo", "Bernini"], category: "Literature" },

    // Sports
    { q: "How many players are on a basketball team (on court)?", a: "5", o: ["4", "5", "6", "7"], category: "Sports" },
    { q: "Which country invented the sport of rugby?", a: "England", o: ["Scotland", "England", "Wales", "Australia"], category: "Sports" },
    { q: "How many rings are on the Olympic flag?", a: "5", o: ["4", "5", "6", "7"], category: "Sports" },
    { q: "What is the highest belt in Judo?", a: "Red belt", o: ["Black belt", "Red belt", "Gold belt", "White belt"], category: "Sports" },
    { q: "In which sport is a shuttlecock used?", a: "Badminton", o: ["Squash", "Tennis", "Badminton", "Pickleball"], category: "Sports" },
    { q: "How many holes are on a standard golf course?", a: "18", o: ["9", "12", "18", "24"], category: "Sports" },
    { q: "What is the national sport of Canada?", a: "Lacrosse/Hockey", o: ["Ice Hockey", "Lacrosse/Hockey", "Baseball", "Curling"], category: "Sports" },
    { q: "Which city hosted the 1936 Olympics?", a: "Berlin", o: ["London", "Paris", "Berlin", "Rome"], category: "Sports" },
    { q: "How long is a marathon in kilometers?", a: "42.195 km", o: ["40 km", "41.5 km", "42.195 km", "45 km"], category: "Sports" },
    { q: "Which country has won the most FIFA World Cups?", a: "Brazil", o: ["Germany", "Italy", "Brazil", "Argentina"], category: "Sports" },

    // Food & Culture
    { q: "Which country is the origin of sushi?", a: "Japan", o: ["China", "Japan", "Korea", "Vietnam"], category: "Culture" },
    { q: "What is the main ingredient in hummus?", a: "Chickpeas", o: ["Lentils", "Chickpeas", "Fava beans", "Peas"], category: "Culture" },
    { q: "Which country invented champagne?", a: "France", o: ["Italy", "France", "Spain", "Germany"], category: "Culture" },
    { q: "What is the staple grain of Japan?", a: "Rice", o: ["Wheat", "Rice", "Barley", "Millet"], category: "Culture" },
    { q: "Which country is famous for inventing pizza?", a: "Italy", o: ["Greece", "France", "Italy", "Turkey"], category: "Culture" },
    { q: "Wasabi is traditionally made from which plant?", a: "Japanese horseradish", o: ["Ginger", "Mustard", "Japanese horseradish", "Radish"], category: "Culture" },
    { q: "What is the traditional Japanese art of paper folding?", a: "Origami", o: ["Ikebana", "Origami", "Bonsai", "Kabuki"], category: "Culture" },
    { q: "Which country does the tango originate from?", a: "Argentina", o: ["Spain", "Brazil", "Argentina", "Cuba"], category: "Culture" },
    { q: "What is the national dish of Spain?", a: "Paella", o: ["Tapas", "Gazpacho", "Paella", "Tortilla"], category: "Culture" },
    { q: "What colour represents death in some Asian cultures?", a: "White", o: ["Black", "Red", "White", "Purple"], category: "Culture" },

    // Logic & Riddles
    { q: "What can you hold without touching it?", a: "A conversation", o: ["Air", "Light", "A conversation", "A thought"], category: "Riddles" },
    { q: "The more you take, the more you leave behind. What am I?", a: "Footsteps", o: ["Time", "Footsteps", "Money", "Memories"], category: "Riddles" },
    { q: "What word becomes shorter when you add two letters to it?", a: "Short", o: ["Brief", "Tiny", "Short", "Small"], category: "Riddles" },
    { q: "I have cities but no houses live there. What am I?", a: "A map", o: ["A map", "A globe", "A book", "A dream"], category: "Riddles" },
    { q: "What runs but never walks, has a mouth but never talks?", a: "A river", o: ["A clock", "A river", "A road", "Wind"], category: "Riddles" },
    { q: "What is always in front of you but can't be seen?", a: "The future", o: ["Air", "The future", "Light", "Your nose"], category: "Riddles" },
    { q: "What has hands but can't clap?", a: "A clock", o: ["A glove", "A clock", "A statue", "A puppet"], category: "Riddles" },
    { q: "I speak without a mouth and hear without ears. What am I?", a: "An echo", o: ["A radio", "An echo", "A phone", "A wall"], category: "Riddles" },
    { q: "What is so fragile that saying its name breaks it?", a: "Silence", o: ["Glass", "Silence", "Peace", "Ice"], category: "Riddles" },
    { q: "I have branches but no fruit, trunk or leaves. What am I?", a: "A bank", o: ["A river", "A family", "A bank", "A tree"], category: "Riddles" },
];

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function startGame() {
    score = 0; lives = 3; currentQIdx = 0; gameActive = true;
    lastCategory = null; deferred = []; poolIndex = 0;
    // Use baseQuestions directly — no triplication, no repeats
    questions = baseQuestions.map(q => ({ ...q }));
    questions.forEach(q => { if (!q.category) q.category = "Math"; });
    shuffledPool = [...questions];
    shuffle(shuffledPool);
    
    scoreEl.textContent = score;
    updateLivesDisplay();
    overlay.classList.remove('visible');
    nextQuestion();
}

function nextQuestion() {
    if (!gameActive) return;
    gameField.innerHTML = '';
    
    // Pool exhaustion: game over — all questions answered!
    if (poolIndex >= shuffledPool.length) {
        gameActive = false;
        submitScore(score);
        menuTitle.textContent = 'Perfect! All questions answered!';
        startBtn.textContent = 'RETAKE';
        overlay.classList.add('visible');
        return;
    }
    
    // Find a question from a different category than last
    let picked = null;
    let safety = 0;
    while (poolIndex < shuffledPool.length && safety < 100) {
        const candidate = shuffledPool[poolIndex];
        poolIndex++;
        if (candidate.category !== lastCategory || poolIndex >= shuffledPool.length) {
            picked = candidate;
            break;
        } else {
            deferred.push(candidate);
        }
        safety++;
    }
    
    // Edge case: all remaining same category — take the next one
    if (!picked && poolIndex < shuffledPool.length) {
        picked = shuffledPool[poolIndex];
        poolIndex++;
    }
    
    // Last resort: from deferred
    if (!picked && deferred.length > 0) {
        picked = deferred.shift();
    }
    
    // If truly nothing left, game over
    if (!picked) {
        gameActive = false;
        submitScore(score);
        menuTitle.textContent = 'Perfect! All questions answered!';
        startBtn.textContent = 'RETAKE';
        overlay.classList.add('visible');
        return;
    }
    
    lastCategory = picked.category;
    questionEl.textContent = picked.q;
    
    let opts = [...picked.o].sort(() => Math.random() - 0.5);
    opts.forEach((opt, i) => createTarget(opt, picked.a, i, opts.length));
}

function createTarget(text, answer, index, total) {
    const el = document.createElement('div');
    el.className = 'target';
    el.textContent = text;
    
    // Position horizontally — center each bubble with translateX(-50%)
    // Clamp so bubbles don't overflow the container edges
    const fieldW = gameField.clientWidth;
    const bubbleW = Math.min(fieldW / total - 8, 120);
    const marginPct = (bubbleW / 2 / fieldW) * 100;
    const gap = 100 / (total + 1);
    let leftPct = (index + 1) * gap;
    leftPct = Math.max(marginPct, Math.min(leftPct, 100 - marginPct));
    el.style.left = leftPct + '%';
    el.style.transform = 'translateX(-50%)';
    
    // Random fall speed
    const duration = TARGET_FALL_DURATION + Math.random() * 3;
    el.style.setProperty('--speed', duration + 's');
    
    el.dataset.correct = text === answer ? 'true' : 'false';
    
    el.addEventListener('click', () => handleTargetClick(el));
    
    // Schedule a miss penalty when this bubble's float animation ends
    // Use setTimeout based on duration for reliable cross-browser behavior
    const missTimeout = (duration * 1000) + 200;
    el._missTimer = setTimeout(() => {
        if (!gameActive) return;
        // Cancel all other miss timers to prevent cascade
        document.querySelectorAll('.target').forEach(t => {
            if (t !== el && t._missTimer) {
                clearTimeout(t._missTimer);
                t._missTimer = null;
            }
        });
        gameActive = false;
        lives--;
        updateLivesDisplay();
        document.body.classList.add('flash-wrong');
        setTimeout(() => document.body.classList.remove('flash-wrong'), 200);
        if (lives <= 0) {
            setTimeout(() => gameOver(), 500);
        } else {
            setTimeout(() => {
                gameActive = true;
                nextQuestion();
            }, 600);
        }
    }, missTimeout);
    
    gameField.appendChild(el);
}

function handleTargetClick(el) {
    if (!gameActive) return;
    gameActive = false;
    
    // Cancel this bubble's miss timer
    if (el._missTimer) {
        clearTimeout(el._missTimer);
        el._missTimer = null;
    }
    
    const isCorrect = el.dataset.correct === 'true';
    
    if (isCorrect) {
        score++;
        scoreEl.textContent = score;
        document.body.classList.add('flash-correct');
        setTimeout(() => document.body.classList.remove('flash-correct'), 200);
        
        // Remove all targets and cancel their miss timers
        document.querySelectorAll('.target').forEach(t => {
            if (t._missTimer) { clearTimeout(t._missTimer); t._missTimer = null; }
            t.remove();
        });
        
        setTimeout(() => {
            gameActive = true;
            nextQuestion();
        }, 400);
    } else {
        lives--;
        updateLivesDisplay();
        document.body.classList.add('flash-wrong');
        setTimeout(() => document.body.classList.remove('flash-wrong'), 200);
        
        el.style.borderColor = 'var(--wrong)';
        el.style.boxShadow = '0 0 20px var(--wrong)';
        
        // Cancel all miss timers before moving on
        document.querySelectorAll('.target').forEach(t => {
            if (t._missTimer) { clearTimeout(t._missTimer); t._missTimer = null; }
        });
        
        if (lives <= 0) {
            setTimeout(() => gameOver(), 500);
        } else {
            setTimeout(() => {
                gameActive = true;
                nextQuestion();
            }, 600);
        }
    }
}

function updateLivesDisplay() {
    livesEl.textContent = '\u270F\uFE0F'.repeat(lives);
}

function gameOver() {
    gameActive = false;
    submitScore(score);
    menuTitle.textContent = 'Game Over';
    startBtn.textContent = 'RETAKE';
    overlay.classList.add('visible');
}

// Start button
startBtn.addEventListener('click', startGame);

// Initial state
menuTitle.textContent = 'TUNE UP';
startBtn.textContent = 'START';
overlay.classList.add('visible');
