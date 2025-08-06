
import { WishlistItem } from './types';

export const NGN_TO_USD_RATE = 1500;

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
    priceNgn: 0,
    priceUsd: 0,
    jijiUrl: "#",
    resellerUrl: "#",
    resellerName: "N/A",
    image: "https://placehold.co/400x300/334155/ffffff?text=General+Notes", // Placeholder image for general notes
    status: 'hidden', // Set to 'hidden' so it doesn't appear in main wishlist or quick nav
    description: "This item serves as a container for general sticky notes not tied to a specific wishlist item.",
    notes: []
},
];

export const wishlistItems: WishlistItem[] = rawWishlistData.map(item => {
    const priceNgn = parseInt(item.price.replace(/[^0-9]/g, ''), 10) || 0;
    return {
        ...item,
        priceNgn,
        priceUsd: priceNgn / NGN_TO_USD_RATE,
    };
});
