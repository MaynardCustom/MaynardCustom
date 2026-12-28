"""Everything the site says, in one place. Edit here, run `python3 src/build.py`, every page updates."""
SITE = dict(name="Maynard Custom", email="maynardscustom@gmail.com", form="https://formspree.io/f/moealpve",
            url="https://maynardcustom.maynardscustom.workers.dev/",
            title="Maynard Custom | Custom PCs built by Walter Maynard",
            desc="Custom gaming and work PCs, built by hand by Walter Maynard. Planned around your budget, every deal shown to you, Windows installed and fully checked before you get it.")

BUILDS = {
 1: dict(name="Snow Edition", case="Thermaltake Core V1", photo="b1-1", specs=[
    ("Case", "Thermaltake Core V1 Snow Edition SPCC Mini ITX"), ("CPU", "Intel Core i5-8400"), ("GPU", "Zotac GTX 1080"),
    ("Motherboard", "ASUS H310I-PLUS"), ("RAM", "16GB DDR4"), ("Storage", "500GB SATA SSD"), ("Cooling", "Thermalright AXP90-X47 White LP")]),
 2: dict(name="Q300L", case="Cooler Master MasterBox Q300L", photo="b2-1", specs=[
    ("Case", "Cooler Master MasterBox Q300L"), ("CPU", "Intel Core i5-12400F"), ("GPU", "Gainward RTX 3060 Ti 8GB"),
    ("Motherboard", "Galaxy H610M-K"), ("RAM", "32GB DDR4 3200MHz"), ("PSU", "Thermaltake Smart 600W 80 Plus"), ("Cooling", "Lian Li Galahad 240mm AIO")]),
 3: dict(name="275R", case="Corsair 275R", photo=None, specs=[
    ("Case", "Corsair 275R"), ("CPU", "AMD Ryzen 7 5800X"), ("GPU", "EVGA RTX 3070 Ti"), ("Motherboard", "ASUS ROG Strix B550-F"),
    ("RAM", "G.Skill Trident 64GB DDR4"), ("Storage", "Crucial 1TB M.2 + Samsung 970 EVO 2TB M.2"), ("PSU", "Corsair 750E Platinum"),
    ("Cooling", "Thermalright Peerless Assassin 120F Black")]),
 4: dict(name="Frame Wood", case="Corsair 4000D Frame Wood", photo="b4-1", specs=[
    ("Case", "Corsair 4000D Frame Wood"), ("CPU", "AMD Ryzen 7 5800XT"), ("GPU", "NVIDIA RTX 3080 FE (used)"), ("Motherboard", "MSI B550M PRO-VDH Wi-Fi"),
    ("RAM", "32GB DDR4 3200MHz"), ("Storage", "2TB M.2 SSD (used) + 1TB SATA SSD"), ("PSU", "ASRock PRO-850G"),
    ("Cooling", "Thermalright Frozen Infinity 360 Black"), ("OS", "Windows 11")]),
}

PHOTOS = {  # name: (alt text, short caption)
 "b4-1": ("Black Corsair 4000D PC with a walnut slat front, seen from the front corner", "Walnut front, black steel"),
 "b4-2": ("Inside of Build 4 with the lighting switched off", "Inside, lights off"),
 "b4-5": ("Inside of Build 4 lit violet and orange in a dark room", "Violet lighting, room dark"),
 "b4-6": ("Inside of Build 4 lit pink and orange", "Sunset lighting"),
 "b4-7": ("Close-up of the RTX 3080 Founders Edition with its power cables combed and tied", "RTX 3080 Founders Edition"),
 "b4-8": ("Close-up of the rear fan, purple CPU pump and memory", "Rear fan, pump and memory"),
 "b4-9": ("Top corner of the open case with the radiator fans lit cyan", "360 mm radiator up top"),
 "b4-10": ("Neatly routed cables between the motherboard, graphics card and front fans", "Every cable tied down"),
 "b4-11": ("Bottom of the walnut front with the power button, audio jack, two USB ports and USB-C", "Power, audio, USB, USB-C"),
 "b4-12": ("Mesh top panel and walnut slats from above", "Mesh top, for the heat"),
 "b1-1": ("White Thermaltake Core V1 cube PC on a desk beside a monitor and a lit keyboard", "Build 1 on its desk"),
 "b2-1": ("Cooler Master Q300L PC with blue lighting and a white liquid cooler", "Build 2, lit blue"),
}

# Photos the viewer flips through, in order. b4-3 and b4-4 (green to blue) stay out: they were taken at a steep angle and look warped.
GALLERY = ["b4-1", "b4-7", "b4-8", "b4-10", "b4-9", "b4-11", "b4-12", "b4-2", "b4-5", "b4-6", "b2-1", "b1-1"]

PROCESS = [
 ("“I’ve always wanted a PC but…”", "That’s usually where it starts. Tell me where you’re at and what you’ve been dreaming about, and I’ll take it from there."),
 ("Budget and use", "What will it run, and how much do you want to put into it? Your answers shape every part I pick."),
 ("Planned around you", "I choose the parts that give you the most performance for your budget. Want a certain look or feature? That goes in too."),
 ("Your look, your call", "Black or white, RGB or none, air or water cooling. The build matches the style you want."),
 ("I hunt the deals", "I search Facebook Marketplace and trusted stores for the best prices, and I show you every deal."),
 ("Built and ready", "I buy the parts, build your PC, install Windows and check that everything works before it reaches your desk."),
]
SERVICES = [
 ("Custom builds", "A complete PC planned around your games, your work and your budget, ready to use."),
 ("Deal hunting", "Good parts from Facebook Marketplace and trusted stores. Every saving goes to you, in the open."),
 ("Upgrades and repairs", "A new graphics card, more memory, or a PC that won’t start. I find the problem, fix it and check it."),
 ("Windows setup", "Windows installed, drivers sorted and everything tested, so it just works."),
]
PROMISES = ["Itemized quotes with no hidden fees", "The best performance your budget can buy", "Marketplace deals passed straight to you",
 "A full check before you get it", "Local pickup or delivery", "Support, upgrades and repairs afterwards"]
REVIEWS = [
 ("Noah H.", 2, "Did quality work, PC still works after a year and a half, and whenever I had a problem I called and he helped fix it."),
 ("Lukas J.", 3, "Very efficient and dedicated to his work. He brought to life my vision of a PC and I couldn’t be happier. He scavenged for the best deals and even found me a monitor within my budget. He was very easy to communicate with and asked good questions to make sure I got exactly what I wanted. I fully recommend and wouldn’t personally do any business with any other builder."),
]
# Fill any of these in and it shows up on the site by itself. Empty means hidden.
EXTRA = dict(phone="", instagram="", facebook="", discord="", area="", warranty="")
# PCs you have for sale right now: ("Name", "$950", "Ryzen 5 5600, RX 6700 XT, 16GB, 1TB", "photo name such as b4-1, or empty")
READY = []
FAQ = [
 ("I don’t know anything about PCs. Is that a problem?", "Not at all. Most people start there. Tell me what you want to play or do and what you’d like to spend, and I’ll handle the rest."),
 ("Do you use used parts?", "When it gets you more PC for your money, and you’ll always know which ones. Build 4 has a used RTX 3080 and a used 2TB drive, and its parts list says so."),
 ("Can I choose how it looks?", "Yes. Black or white, RGB or none, air or water cooling. Send me a picture of something you like and I’ll work toward it."),
 ("What’s done when I get it?", "Windows is installed, the drivers are sorted and everything has been tested. Plug it in and play."),
 ("How do I get my PC?", "Local pickup or delivery. We’ll agree on that when we plan the build."),
 ("What if something goes wrong later?", "Message me. I do support, repairs and upgrades after the build too."),
 ("Can you fix or upgrade the PC I have?", "Yes. Tell me what it does, or what you wish it did, and I’ll take a look."),
 ("How soon will I hear from you?", "Within 24 hours, with a plan and an itemized quote."),
]
# Average fps at ultra settings in Tom's Hardware's test games, and the lowest new US price it listed. Checked 28 December 2026.
FPS_SOURCE = "https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html"
PRICE_SOURCE = "https://www.tomshardware.com/news/lowest-gpu-prices"
CARDS = [("RTX 3060 Ti", "Build 2", 74.2, 51.0, 19.4, 1), ("RTX 5060", "new, $461", 88.5, 59.8, 21.8, 0), ("RTX 3070 Ti", "Build 3", 94.6, 66.9, 26.0, 1), ("RTX 5060 Ti 16GB", "new, $829", 105.2, 73.4, 40.2, 0),
         ("RTX 3080", "Build 4, used", 111.6, 82.0, 43.9, 1), ("RTX 5070", "new, $919", 132.6, 96.4, 54.3, 0)]
