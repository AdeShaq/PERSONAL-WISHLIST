import { WishlistItem, TimeBlock, AggregatedWeeklyGoal, Category } from './types'; // Import Category

export const NGN_TO_USD_RATE = 1500;

import { GOMYCODEModule } from './types';

export const initialGOMYCODEModules: GOMYCODEModule[] = [
    {
        id: '1',
        name: 'Introduction to Web Development',
        progress: 100,
        progressHistory: []
    },
    {
        id: '2',
        name: 'JavaScript Fundamentals',
        progress: 50,
        progressHistory: []
    },
    {
        id: '3',
        name: 'React.js Basics',
        progress: 0,
        progressHistory: []
    },
    {
        id: '4',
        name: 'State Management with Redux',
        progress: 0,
        progressHistory: []
    },
    {
        id: '5',
        name: 'Building APIs with Node.js',
        progress: 0,
        progressHistory: []
    },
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

// NEW: Schedule Data for Bootcamp Day and Focus Day
export const bootcampDaySchedule: TimeBlock[] = [
    { id: 'b1', title: 'Morning Prayer & Reflection', category: 'Personal Growth', startTime: '07:00', endTime: '07:30' },
    { id: 'b2', title: 'Gym Session', category: 'Fitness', startTime: '07:30', endTime: '08:30' },
    { id: 'b3', title: 'Breakfast & Prep', category: 'Routine', startTime: '08:30', endTime: '09:00' },
    { id: 'b4', title: 'GOMYCODE: Deep Work Block', category: 'Coding', startTime: '09:00', endTime: '13:00' },
    { id: 'b5', title: 'Lunch Break', category: 'Routine', startTime: '13:00', endTime: '14:00' },
    { id: 'b6', title: 'GOMYCODE: Labs & Projects', category: 'Coding', startTime: '14:00', endTime: '17:00' },
    { id: 'b7', title: 'Commute / Wind Down', category: 'Routine', startTime: '17:00', endTime: '18:00' },
    { id: 'b8', title: 'Design Portfolio Work', category: 'Creative', startTime: '18:00', endTime: '19:30' },
    { id: 'b9', title: 'Dinner', category: 'Routine', startTime: '19:30', endTime: '20:30' },
    { id: 'b10', title: 'CS50 Coursework', category: 'Coding', startTime: '20:30', endTime: '22:00' },
    { id: 'b11', title: 'Reading: \'The Pragmatic Programmer\'', category: 'Personal Growth', startTime: '22:00', endTime: '23:00' },
    { id: 'b12', title: 'Plan Next Day & Shutdown', category: 'Routine', startTime: '23:00', endTime: '00:00' },
];

export const focusDaySchedule: TimeBlock[] = [
    { id: 'f1', title: 'Morning Prayer & Reflection', category: 'Personal Growth', startTime: '07:00', endTime: '07:30' },
    { id: 'f2', title: 'Graphic Design Sprint', category: 'Creative', startTime: '07:30', endTime: '09:00' },
    { id: 'f3', title: 'Project: Full-Stack App Dev', category: 'Coding', startTime: '09:00', endTime: '12:00' },
    { id: 'f4', title: 'Lunch & Walk', category: 'Routine', startTime: '12:00', endTime: '13:00' },
    { id: 'f5', title: 'GOMYCODE: Module Review', category: 'Coding', startTime: '13:00', endTime: '15:00' },
    { id: 'f6', title: 'Gym Session', category: 'Fitness', startTime: '15:00', endTime: '16:30' },
    { id: 'f7', title: 'Reading: \'Atomic Habits\'', category: 'Personal Growth', startTime: '16:30', endTime: '18:00' },
    { id: 'f8', title: 'Dinner', category: 'Routine', startTime: '18:00', endTime: '19:00' },
    { id: 'f9', title: 'Portfolio Refinement', category: 'Creative', startTime: '19:00', endTime: '22:00' },
    { id: 'f10', title: 'Free Time / Social', category: 'Routine', startTime: '22:00', endTime: '00:00' },
];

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
    const aggregatedTargets = new Map<string, { totalHours: number; category: Category; unit: string }>();

    // Process Bootcamp Day Schedule (3 days/week)
    bootcampDaySchedule.forEach(block => {
        const duration = getDurationInHours(block.startTime, block.endTime);
        const key = block.title; // Use title as key to aggregate across schedules

        if (aggregatedTargets.has(key)) {
            aggregatedTargets.get(key)!.totalHours += duration;
        } else {
            aggregatedTargets.set(key, { totalHours: duration, category: block.category, unit: 'hours' });
        }
    });

    // Process Focus Day Schedule (3 days/week)
    focusDaySchedule.forEach(block => {
        const duration = getDurationInHours(block.startTime, block.endTime);
        const key = block.title;

        if (aggregatedTargets.has(key)) {
            aggregatedTargets.get(key)!.totalHours += duration;
        } else {
            aggregatedTargets.set(key, { totalHours: duration, category: block.category, unit: 'hours' });
        }
    });

    // Now, apply the weekly multipliers and create the final AggregatedWeeklyGoal array
    const finalWeeklyGoals: AggregatedWeeklyGoal[] = [];

    aggregatedTargets.forEach((data, title) => {
        let multiplier = 0;
        let unit = data.unit; // Default unit

        // Determine multiplier based on task type
        if (['Morning Prayer & Reflection', 'Breakfast & Prep', 'Lunch Break', 'Dinner', 'Plan Next Day & Shutdown', 'Lunch & Walk', 'Free Time / Social'].includes(title)) {
            multiplier = 7; // Daily recurring tasks
        } else if (title === 'Gym Session') {
            multiplier = 6; // Fitness tasks
        } else if (bootcampDaySchedule.some(b => b.title === title)) {
            multiplier = 3; // Bootcamp-focused tasks
        } else if (focusDaySchedule.some(f => f.title === title)) {
            multiplier = 3; // Growth-focused tasks
        }

        if (multiplier > 0) {
            finalWeeklyGoals.push({
                id: title.toLowerCase().replace(/\s/g, '-').replace(/'/g, ''), // Generate a clean ID
                title: title,
                category: data.category, // Include category here
                currentProgress: 0, // This will be updated by user input or other tracking
                targetProgress: data.totalHours * multiplier,
                unit: unit,
            });
        }
    });

    // Ensure specific tasks are included with their correct multipliers if missed by general logic
    // This is a manual override/addition for clarity and to ensure all prompt items are covered.
    const specificTasks: { title: string; category: Category; duration: number; multiplier: number; unit: string }[] = [
        // Daily Recurring Tasks (7 days/week) - ensuring they are correctly counted
        { title: 'Morning Prayer & Reflection', category: 'Personal Growth', duration: getDurationInHours('07:00', '07:30'), multiplier: 7, unit: 'hours' },
        { title: 'Breakfast & Prep', category: 'Routine', duration: getDurationInHours('08:30', '09:00'), multiplier: 7, unit: 'hours' },
        { title: 'Lunch Break', category: 'Routine', duration: getDurationInHours('13:00', '14:00'), multiplier: 7, unit: 'hours' },
        { title: 'Dinner', category: 'Routine', duration: getDurationInHours('19:30', '20:30'), multiplier: 7, unit: 'hours' }, // Using bootcamp duration
        { title: 'Plan Next Day & Shutdown', category: 'Routine', duration: getDurationInHours('23:00', '00:00'), multiplier: 7, unit: 'hours' },
        
        // Bootcamp-Focused Tasks (3 days/week)
        { title: 'GOMYCODE: Deep Work Block', category: 'Coding', duration: getDurationInHours('09:00', '13:00'), multiplier: 3, unit: 'hours' },
        { title: 'GOMYCODE: Labs & Projects', category: 'Coding', duration: getDurationInHours('14:00', '17:00'), multiplier: 3, unit: 'hours' },
        { title: 'CS50 Coursework', category: 'Coding', duration: getDurationInHours('20:30', '22:00'), multiplier: 3, unit: 'hours' },
        { title: 'Design Portfolio Work', category: 'Creative', duration: getDurationInHours('18:00', '19:30'), multiplier: 3, unit: 'hours' },
        { title: 'Reading: \'The Pragmatic Programmer\'', category: 'Personal Growth', duration: getDurationInHours('22:00', '23:00'), multiplier: 3, unit: 'hours' },

        // Growth-Focused Tasks (3 days/week)
        { title: 'Graphic Design Sprint', category: 'Creative', duration: getDurationInHours('07:30', '09:00'), multiplier: 3, unit: 'hours' },
        { title: 'Project: Full-Stack App Dev', category: 'Coding', duration: getDurationInHours('09:00', '12:00'), multiplier: 3, unit: 'hours' },
        { title: 'GOMYCODE: Module Review', category: 'Coding', duration: getDurationInHours('13:00', '15:00'), multiplier: 3, unit: 'hours' },
        { title: 'Portfolio Refinement', category: 'Creative', duration: getDurationInHours('19:00', '22:00'), multiplier: 3, unit: 'hours' },
        { title: 'Reading: \'Atomic Habits\'', category: 'Personal Growth', duration: getDurationInHours('16:30', '18:00'), multiplier: 3, unit: 'hours' },
        
        // Fitness Tasks (6 days/week)
        { title: 'Gym Session', category: 'Fitness', duration: getDurationInHours('07:30', '08:30'), multiplier: 6, unit: 'hours' }, // Using bootcamp duration
    ];

    // Use a map to ensure uniqueness and apply correct multipliers, prioritizing specificTasks
    const finalTargetsMap = new Map<string, AggregatedWeeklyGoal>();

    specificTasks.forEach(task => {
        finalTargetsMap.set(task.title, {
            id: task.title.toLowerCase().replace(/\s/g, '-').replace(/'/g, ''),
            title: task.title,
            category: task.category, // Ensure category is set
            currentProgress: 0, // Default to 0, will be loaded from storage
            targetProgress: task.duration * task.multiplier,
            unit: task.unit,
        });
    });

    return Array.from(finalTargetsMap.values());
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
