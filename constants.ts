// src/constants.ts

import { WishlistItem, TimeBlock, AggregatedWeeklyGoal, ScheduleCategory, GOMYCODEModule } from './types';
import { v4 as uuidv4 } from 'uuid';

export const NGN_TO_USD_RATE = 1500;

// NOTE: This is the updated GOMYCODE curriculum.
export const initialGOMYCODEModules: GOMYCODEModule[] = [
    { id: 'gmc1', name: 'Intro to the Web', progress: 0 },
    { id: 'gmc2', name: 'Git & Version Control', progress: 0 },
    { id: 'gmc3', name: 'HTML Basics', progress: 0 },
    { id: 'gmc4', name: 'CSS Essentials', progress: 0 },
    { id: 'gmc5', name: 'Responsive Design (Bootstrap)', progress: 0 },
    { id: 'gmc6', name: 'Algorithms & Data Structures', progress: 0 },
    { id: 'gmc7', name: 'JavaScript Foundations', progress: 0 },
    { id: 'gmc8', name: 'The World of DOM', progress: 0 },
    { id: 'gmc9', name: 'Foundations of AI-Powered Vibe Coding', progress: 0 },
    { id: 'gmc10', name: 'Code the Vibe: From Layout to Interaction with AI', progress: 0 },
    { id: 'gmc11', name: 'Best Practices and Workflow Optimization with AI', progress: 0 },
    { id: 'gmc12', name: 'Final Project Studio - Build & Deploy with AI', progress: 0 },
    { id: 'gmc13', name: 'ES6', progress: 0 },
    { id: 'gmc14', name: 'REACT JS', progress: 0 },
    { id: 'gmc15', name: 'Node.js Fundamentals', progress: 0 },
    { id: 'gmc16', name: 'Express.js & APIs', progress: 0 },
    { id: 'gmc17', name: 'Database Design & MongoDB', progress: 0 },
    { id: 'gmc18', name: 'Authentication & Security', progress: 0 },
    { id: 'gmc19', name: 'Testing & Deployment', progress: 0 },
    { id: 'gmc20', name: 'Interview Preparation and Final Review', progress: 0 },
];

const rawWishlistData = [
    {
        id: 1,
        name: "Macbook Pro 2021 M1 Pro 16gb 512gb 14",
        price: "₦1,400,000",
        jijiUrl: "https://jiji.ng/ikeja/computers-and-laptops/laptop-apple-macbook-pro-2021-m1-32gb-apple-m1-pro-ssd-1t-w4KtHHhmNV1rPtIGSBDUzHM7.html?page=1&pos=2&cur_pos=2&ads_per_page=24&ads_count=58&lid=W_SsRPxU1oMXffsu&indexPosition=1",
        resellerUrl: "https://www.maccenter.com.ng/",
        resellerName: "Mac Center",
        image: "https://cdsassets.apple.com/live/SZLF0YNV/images/sp/111902_mbp14-silver2.png",
        description: "A powerhouse for both design and development, the M1 Pro chip handles demanding tasks like rendering, compiling code, and running virtual machines with ease. Its Liquid Retina XDR display provides exceptional color accuracy for design work."
    },
    {
        id: 2,
        name: "IPhone 13 Pro 256gb",
        price: "₦600,000",
        jijiUrl: "https://jiji.ng/ikeja/mobile-phones/apple-iphone-13-pro-256-gb-blue-43a4Xt02DGB29xNf2NuIv4dS.html?page=1&pos=8&cur_pos=8&ads_per_page=13&ads_count=13&lid=jnkvBQAd7LSXy2vB&indexPosition=7",
        resellerUrl: "https://www.maccenter.com.ng/",
        resellerName: "Mac Center",
        image: "https://static.wixstatic.com/media/6469df_59ca1b454cbd48ceacd406f251ef97fa~mv2.png/v1/fill/w_520,h_520,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/6469df_59ca1b454cbd48ceacd406f251ef97fa~mv2.png",
        description: "Seamlessly integrates into the Apple ecosystem, perfect for testing mobile designs and apps. The ProMotion display makes UI interactions feel incredibly smooth, and the powerful camera is great for capturing high-quality assets on the go."
    },
    {
        id: 3,
        name: "Samsung T7 External SSD 2gb",
        price: "₦300,000",
        jijiUrl: "https://jiji.ng/ikeja/computer-hardware/2tb-samsung-t7-external-ssd-storage-drive-1050mb-s-8ZFt6HY17zWiSEzsf56EWwqE.html",
        resellerUrl: "https://www.samsung.com/africa_en/offer/nigeria/service-centres/",
        resellerName: "Samsung Nigeria",
        image: "https://image.semiconductor.samsung.com/image/samsung/p6/semiconductor/consumer-storage/portable-ssd/new-t7/memory-t7-feature3-pc.png?$ORIGIN_PNG$",
        description: "Blazing-fast external storage is essential for large project files, assets, and backups. The T7's speed dramatically reduces load times and transfer speeds, boosting productivity when working with video or large codebases."
    },
    {
        id: 4,
        name: "Logitech Mx Master 3s",
        price: "₦120,000",
        jijiUrl: "https://jiji.ng/ikeja/computer-accessories/logitech-mx-master-3s-wireless-mouse-BjDG9dtj4uMqoodnO0lAYj1K.html",
        resellerUrl: "https://cctech.ng/product/logitech-products-dealers-in-nigeria/",
        resellerName: "CrownCrystal Tech",
        image: "https://www-konga-com-res.cloudinary.com/w_500,f_auto,fl_lossy,dpr_auto,q_auto/media/catalog/product/H/E/227734_1708696528.jpg",
        description: "The ultimate ergonomic mouse for creators. Its customizable buttons and wheels can be mapped to specific shortcuts in design tools and IDEs, making it a must-have for long hours of detailed work."
    },
    {
        id: 5,
        name: "Ipad Mini 6 64gb",
        price: "₦550,000",
        jijiUrl: "https://jiji.ng/ikeja/tablets/new-apple-ipad-mini-6-64-gb-gray-pXPErUIMwQmTCkYdsRVUDpvX.html?page=1&pos=2&cur_pos=2&ads_per_page=23&ads_count=250&lid=XNCifww_GsTcBXdf&indexPosition=1",
        resellerUrl: "https://www.apple.com/ng/ipad-mini/",
        resellerName: "Apple (Nigeria)",
        image: "https://applepremiumstore.com.ng/wp-content/uploads/2021/09/ipad-mini-select-wifi-space-gray-202109.png",
        description: "A versatile and portable canvas for sketching ideas, taking notes, and reviewing designs with Apple Pencil. It's also a great secondary display or a testing device for tablet-specific layouts and interactions."
    },
    {
        id: 6,
        name: "Apple Pencil 2nd Gen",
        price: "₦150,000",
        jijiUrl: "https://jiji.ng/ikeja/cell-phones-tablets-accessories/apple-pencil-2nd-generation-for-ipad-pro-saQthCnSN7rrVpAOOaBW8nIZ.html?page=1&pos=4&cur_pos=4&ads_per_page=50&ads_count=50&lid=J_M1jzVoJ_UOOJG_&indexPosition=3",
        resellerUrl: "https://www.apple.com/apple-pencil/",
        resellerName: "Apple (Nigeria)",
        image: "https://clasicoshub.ng/wp-content/uploads/2024/04/s-l400.jpg",
        description: "The key to unlocking the iPad's full potential for design. It offers pixel-perfect precision, low latency, and pressure sensitivity, making it feel like a natural drawing tool for sketching and wireframing."
    },
    {
        id: 7,
        name: "Laptop 360 Rotating Cooling Stand",
        price: "₦30,000",
        jijiUrl: "https://jiji.ng/ikeja/computer-accessories/laptop-stand-computer-stand-with-cooling-fan-rotatable-360-zMKpQlsnEuqzHxhu0nvVS4hv.html",
        resellerUrl: "#",
        resellerName: "N/A",
        image: "https://www-konga-com-res.cloudinary.com/f_auto,fl_lossy,dpr_auto,q_auto/media/catalog/product/Y/O/199476_1746491456.jpg",
        description: "Improves ergonomics by raising the laptop to eye level, reducing neck strain. The integrated cooling fan prevents thermal throttling during intensive tasks, ensuring peak performance from the Macbook Pro."
    },
    {
        id: 8,
        name: "Oraimo BoomPop Pro",
        price: "₦60,000",
        jijiUrl: "https://ng.oraimo.com/product/oraimo-boompop-pro-hybrid-noise-cancellation-swipe-contro-wireless-headphones?ean=4894947069345",
        resellerUrl: "https://ng.oraimo.com/",
        resellerName: "Oraimo",
        image: "https://cdn-img.oraimo.com/fit-in/600x600/KE/product/2025/05/19/oraimo-BoomPop-Pro-OHP-917-What-in-the-Box.jpg",
        description: "Provides quality audio for focused work sessions and client calls. Active Noise Cancellation helps block out distractions, creating a personal bubble for deep concentration on complex coding or design problems."
    },
    {
        id: 9,
        name: "Oraimo Powerjet Laptop Powerbank",
        price: "₦80,000",
        jijiUrl: "https://ng.oraimo.com/product/oraimo-powerjet-130-27600mah-smart-display-130w-fast-charge-power-bank-for-laptop-and-phone?ean=4894947025495",
        resellerUrl: "https://ng.oraimo.com/",
        resellerName: "Oraimo",
        image: "https://cdn-img.oraimo.com/tinymce/images/b3bccb1332ad4c937569a4e5b9d04b0866c8265caa4e4.jpg",
        description: "A high-capacity power bank capable of charging a laptop ensures that work isn't interrupted when away from a power outlet. It's a lifesaver for mobile workflows, travel, and power outages."
    },
    {
        id: 10,
        name: "Oraimo Spacebuds Pro",
        price: "₦100,000",
        jijiUrl: "https://ng.oraimo.com/product/oraimo-spacebuds-pro-50db-anc-noise-cancelling-earbuds-sound360-spatial-audio?ean=4894947026850",
        resellerUrl: "https://ng.oraimo.com/",
        resellerName: "Oraimo",
        image: "https://cdn-img.oraimo.com/tinymce/images/db664714c59868755d5d0eb81dd6ec8d67089af516417.jpg",
        description: "Wireless earbuds are perfect for on-the-go calls and listening to music without being tethered to a device. Their compact size makes them an essential part of a mobile developer and designer's toolkit."
    },
    {
        id: 11,
        name: "Temu Items",
        price: "₦310,000",
        jijiUrl: "#",
        resellerUrl: "https://www.temu.com/",
        resellerName: "Temu",
        image: "https://www.thedailyupside.com/wp-content/uploads/2024/05/temu-shopping-bag_05-14-24_connor-lin.png",
        description: "A collection of various small gadgets and accessories to optimize the workspace. This can include cable organizers, desk mats, and other quality-of-life improvements that create a more efficient and pleasant environment."
    },
    {
        id: 9999, // A unique ID for general notes, unlikely to conflict with real items
        name: "General Notes",
        price: "₦0", // No price as it's not a purchasable item
        jijiUrl: "#",
        resellerUrl: "#",
        resellerName: "N/A",
        image: "https://placehold.co/400x300/334155/ffffff?text=General+Notes", // Placeholder image for general notes
        status: 'hidden', // Set to 'hidden' so it doesn't appear in main wishlist or quick nav
        description: "This item serves as a container for general sticky notes not tied to a specific wishlist item.",
        notes: []
    },
];

// Helper to add unique IDs to blocks
const withIds = (blocks: Omit<TimeBlock, 'id'>[]): TimeBlock[] =>
  blocks.map(block => ({ ...block, id: uuidv4() }));


export const growthDaySchedule: TimeBlock[] = withIds([
  { title: 'Wake Up & Prep', startTime: '07:00', endTime: '07:30', category: 'Routine', description: "Time to start the day. Get out of bed, make your bed, and do your morning stretches to wake up your body." },
  { title: 'Morning Prayer', startTime: '07:30', endTime: '08:00', category: 'Personal Growth', description: "A quiet moment for reflection, gratitude, and setting a positive intention for the day ahead." },
  { title: 'Breakfast & Rest', startTime: '08:00', endTime: '08:45', category: 'Routine', description: "Fuel your body with a healthy breakfast. Use the rest of the time to relax and mentally prepare for the day." },
  { title: 'Prep for Gym', startTime: '08:45', endTime: '10:00', category: 'Routine', description: "Get your gym clothes on, pack your bag, and do a light warm-up. Get your mind in the zone for a great workout." },
  { title: 'Gym Session', startTime: '10:00', endTime: '12:00', category: 'Fitness', description: "Focus on your planned workout. Push your limits, maintain good form, and work towards your fitness goals." },
  { title: 'Post-Workout & Travel', startTime: '12:00', endTime: '13:00', category: 'Routine', description: "Cool down, stretch, and travel back home. Rehydrate and get ready for the next block." },
  { title: 'Lunch', startTime: '13:00', endTime: '14:00', category: 'Routine', description: "Refuel with a balanced lunch to support muscle recovery and provide energy for the afternoon." },
  { title: 'Deep Work: GOMYCODE Self-study', startTime: '14:00', endTime: '18:00', category: 'Coding', description: "Four hours of uninterrupted focus on GOMYCODE materials. Review lessons, work on projects, and solidify your understanding of full-stack development." },
  { title: 'Creative Work: Project Presentation & Socials', startTime: '18:00', endTime: '19:00', category: 'Creative', description: "Work on your personal brand. Prepare presentations for your projects, create content for social media, and engage with the tech community online." },
  { title: 'CS50 Coursework', startTime: '19:00', endTime: '20:00', category: 'Coding', description: "Dedicate this hour to Harvard's CS50. Watch lectures, solve problem sets, and deepen your computer science fundamentals." },
  { title: 'Dinner & Decompress', startTime: '20:00', endTime: '21:00', category: 'Routine', description: "Enjoy your dinner. Use this time to unwind from the day's work. Watch something, listen to music, or just relax." },
  { title: 'Book Reading', startTime: '21:00', endTime: '22:00', category: 'Personal Growth', description: "Expand your knowledge. Read a chapter from a book on tech, personal development, or any subject that interests you." },
  { title: 'Flex Time / Wind Down', startTime: '22:00', endTime: '23:00', category: 'Routine', description: "This time is flexible. You can use it to catch up on tasks, pursue a hobby, or simply start winding down for the night." },
  { title: 'Evening Prayer & Bible Study', startTime: '23:00', endTime: '00:00', category: 'Personal Growth', description: "End the day with reflection and spiritual study. A calm and centered mind promotes restful sleep." },
]);

export const bootcampDaySchedule: TimeBlock[] = withIds([
  { title: 'Wake Up & Prep', startTime: '07:00', endTime: '07:30', category: 'Routine', description: "Rise and shine! A consistent wake-up time is key. Prepare yourself for a productive day." },
  { title: 'Morning Prayer', startTime: '07:30', endTime: '08:00', category: 'Personal Growth', description: "Start your day with mindfulness and gratitude. Set a positive tone for the hours ahead." },
  { title: 'Breakfast & Tidy Room', startTime: '08:00', endTime: '08:45', category: 'Routine', description: "A good breakfast fuels your brain. Tidying your space creates a clear environment for a clear mind." },
  { title: 'CS50 Coursework', startTime: '08:45', endTime: '10:45', category: 'Coding', description: "Dive into fundamental computer science concepts with Harvard's CS50. This builds a strong foundation for your developer skills." },
  { title: 'Creative Work: Design Projects', startTime: '10:45', endTime: '12:30', category: 'Creative', description: "Switch gears to your creative side. Work on UI/UX design projects, build your portfolio, and practice your design skills." },
  { title: 'Lunch & Prep for Bootcamp', startTime: '12:30', endTime: '13:00', category: 'Routine', description: "Have a nutritious lunch and get everything ready for your GOMYCODE class. Pack your bag and review your notes." },
  { title: 'Travel to GOMYCODE', startTime: '13:00', endTime: '14:00', category: 'Routine', description: "Time to head out. Use this travel time to listen to a tech podcast or mentally prepare for the class." },
  { title: 'GOMYCODE: Full-Stack Class', startTime: '14:00', endTime: '18:00', category: 'Coding', description: "Engage fully in the instructor-led session. Ask questions, participate in discussions, and absorb as much as you can." },
  { title: 'Travel Home', startTime: '18:00', endTime: '19:00', category: 'Routine', description: "On your way back, reflect on what you learned. Identify key takeaways and areas you need to review." },
  { title: 'Dinner & Decompress', startTime: '19:00', endTime: '20:00', category: 'Routine', description: "You've earned a break. Enjoy your dinner and allow your mind to rest and decompress from the intensive learning." },
  { title: 'Book Reading', startTime: '20:00', endTime: '21:00', category: 'Personal Growth', description: "Dedicate time to reading. Broaden your perspective with books on technology, design, or personal growth." },
  { title: 'GOMYCODE: Review & Practice', startTime: '21:00', endTime: '23:00', category: 'Coding', description: "Solidify today's lessons. Review the material, refactor your code, and complete any assigned practice exercises. This is crucial for retention." },
  { title: 'Evening Prayer & Bible Study', startTime: '23:00', endTime: '00:00', category: 'Personal Growth', description: "Conclude your day with quiet reflection and spiritual nourishment. Prepare for a peaceful night's rest." },
]);

export const restDaySchedule: TimeBlock[] = withIds([
  { title: 'Wake Up (No Alarm)', startTime: '07:30', endTime: '08:00', category: 'Routine', description: "Allow your body to wake up naturally. This is key to recovery and listening to your body's needs." },
  { title: 'Morning Prayer', startTime: '08:00', endTime: '09:00', category: 'Personal Growth', description: "A longer, more relaxed session for spiritual connection and gratitude to start your day of rest." },
  { title: 'Church / Spiritual Focus', startTime: '09:00', endTime: '12:00', category: 'Personal Growth', description: "Dedicate this time to your spiritual community and practices. A cornerstone of your rest day." },
  { title: 'Sunday Lunch', startTime: '12:00', endTime: '13:30', category: 'Routine', description: "Enjoy a leisurely and hearty lunch. A time for good food and relaxation, perhaps with family or friends." },
  { title: 'Afternoon Rest / Nap', startTime: '13:30', endTime: '15:00', category: 'Routine', description: "Recharge your batteries with a nap or quiet rest. This will help you feel refreshed for the week ahead." },
  { title: 'Book Reading', startTime: '15:00', endTime: '16:30', category: 'Personal Growth', description: "Read for pleasure and knowledge without pressure. Get lost in a good book." },
  { title: 'Plan The Week Ahead', startTime: '16:30', endTime: '18:00', category: 'Creative', description: "Set yourself up for success. Review your goals, schedule important tasks, and create a clear plan for the upcoming week. This reduces stress and increases focus." },
  { title: 'Free Time / Family / Friends', startTime: '18:00', endTime: '20:00', category: 'Routine', description: "This time is for connection and enjoyment. Spend it with loved ones or on hobbies that you enjoy." },
  { title: 'Dinner', startTime: '20:00', endTime: '21:00', category: 'Routine', description: "A relaxed dinner to cap off the day." },
  { title: 'Relax & Wind Down', startTime: '21:00', endTime: '23:00', category: 'Routine', description: "Ease into the evening. Watch a movie, listen to calming music, or do anything that helps you relax completely." },
  { title: 'Evening Prayer & Bible Study', startTime: '23:00', endTime: '00:00', category: 'Personal Growth', description: "End your day of rest with a final moment of peace and reflection, preparing you for the new week." },
]);

// Helper function to calculate duration in hours
const getDurationInHours = (startTime: string, endTime: string): number => {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    let totalStartMinutes = startHour * 60 + startMin;
    let totalEndMinutes = endHour * 60 + endMin;

    // Handle midnight wrap-around (e.g., 23:00 - 00:00)
    if (totalEndMinutes < totalStartMinutes) {
        totalEndMinutes += 24 * 60;
    }

    return (totalEndMinutes - totalStartMinutes) / 60; // Duration in hours
};

// Function to calculate weekly aggregated targets based on schedules
export const calculateWeeklyTargets = (): AggregatedWeeklyGoal[] => {
    // FIX: Changed the Map's type for `category` from `Category` to `ScheduleCategory`
    // This ensures we are storing the string ('Coding') not trying to store an object.
    const aggregatedTargets = new Map<string, { totalHours: number; category: ScheduleCategory; unit: string }>();

    // Process Bootcamp Day Schedule (assumed frequency)
    bootcampDaySchedule.forEach(block => {
        const duration = getDurationInHours(block.startTime, block.endTime);
        const key = block.title;

        if (aggregatedTargets.has(key)) {
            aggregatedTargets.get(key)!.totalHours += duration;
        } else {
            // This is now type-safe because block.category is a ScheduleCategory string
            aggregatedTargets.set(key, { totalHours: duration, category: block.category, unit: 'hours' });
        }
    });

    // Process Growth Day Schedule (assumed frequency)
    growthDaySchedule.forEach(block => {
        const duration = getDurationInHours(block.startTime, block.endTime);
        const key = block.title;

        if (aggregatedTargets.has(key)) {
            aggregatedTargets.get(key)!.totalHours += duration;
        } else {
            // This is also now type-safe
            aggregatedTargets.set(key, { totalHours: duration, category: block.category, unit: 'hours' });
        }
    });
    
    // NOTE: The logic below is a simplified aggregation. You might need to adjust multipliers
    // based on how many "Bootcamp" vs "Growth" days you have in a week.
    // This is just a placeholder to keep your function working with the new data.
    const finalWeeklyGoals: AggregatedWeeklyGoal[] = [];
    aggregatedTargets.forEach((data, title) => {
         finalWeeklyGoals.push({
            id: title.toLowerCase().replace(/\s/g, '-').replace(/['&/]/g, ''),
            title: title,
            category: data.category,
            currentProgress: 0,
            targetProgress: data.totalHours * 3, // Example: Assume 3 days a week for each task type
            unit: data.unit,
        });
    });

    return finalWeeklyGoals;
};

export const wishlistItems: WishlistItem[] = rawWishlistData.map(item => {
    const priceNgn = parseInt(item.price.replace(/[^0-9]/g, ''), 10) || 0;
    // Ensure 'status' and 'notes' are initialized if not present in raw data
    return {
        ...item,
        priceNgn,
        priceUsd: priceNgn / NGN_TO_USD_RATE,
        status: (item as any).status || 'active', // Cast to any to access status if it exists, default to 'active'
        notes: (item as any).notes || [], // Cast to any to access notes if it exists, default to empty array
    };
});