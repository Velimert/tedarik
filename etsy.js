/**
 * SUPPLIER FINDER - AŞAMA 2
 * Etsy Product Analyzer Module
 * 
 * Bu modül Etsy URL'lerini doğrular, analiz eder ve ürün verisini çeker.
 * İleride eklenecek Backend API / Web Scraping servisleri için hazır mimariye sahiptir.
 */

const EtsyAnalyzer = (() => {

    /**
     * Girilen string'in geçerli bir Etsy ürün URL'si olup olmadığını kontrol eder.
     * @param {string} url 
     * @returns {boolean}
     */
    const validateEtsyUrl = (url) => {
        try {
            const parsedUrl = new URL(url);
            const isEtsyDomain = parsedUrl.hostname.includes('etsy.com');
            const isListingPath = parsedUrl.pathname.includes('/listing/');
            return isEtsyDomain && isListingPath;
        } catch (e) {
            return false;
        }
    };

    /**
     * Etsy ürün bilgilerini çeker.
     * Tarayıcı kısıtlamaları (CORS/Anti-Scraping) nedeniyle istemci tarafından 
     * doğrudan Etsy HTML'i okunamayacağı için kontrollü hata fırlatır.
     * Backend API hazır olduğunda doğrudan buraya bağlanacaktır.
     * 
     * @param {string} productUrl 
     * @returns {Promise<Object>}
     */
    const fetchEtsyProductData = async (productUrl) => {
        // 1. URL Doğrulama
        if (!validateEtsyUrl(productUrl)) {
            console.error(`[EtsyAnalyzer Error]: Invalid Etsy URL provided -> "${productUrl}"`);
            throw new Error("Invalid Etsy product URL. Please provide a valid etsy.com/listing/... link.");
        }

        console.log(`[EtsyAnalyzer]: Attempting to fetch product data for: ${productUrl}`);

        try {
            /* 
               CORS SIMULATION & BACKEND INTEGRATION POINT:
               Tarayıcıdan yapılan direkt 'fetch' istekleri Etsy tarafından CORS nedeniyle engellenir.
               Aşağıdaki blok, frontend tarafında bu engeli yakalar ve konsola teknik detayı yazar.
            */
            const response = await fetch(productUrl, { mode: 'cors' });
            
            if (!response.ok) {
                throw new Error(`HTTP Error! Status: ${response.status}`);
            }

            const htmlText = await response.text();
            // İleride HTML Parse (DOMParser) veya JSON-LD extraction mantığı buraya eklenecektir.
            return parseEtsyHtml(htmlText, productUrl);

        } catch (error) {
            // CORS veya Ağ Hatası Yakalama
            console.error(
                `[EtsyAnalyzer Error]: Direct browser fetching blocked by CORS or Anti-Scraping policy.\n` +
                `Target URL: ${productUrl}\n` +
                `Technical Details:`, error
            );

            // Sistem sahte veri üretmez, Aşama 2 kuralları gereği açıkça hata fırlatır.
            throw new Error("Unable to retrieve Etsy product data due to browser CORS policies. A backend server/proxy is required to scrape direct Etsy listings.");
        }
    };

    /**
     * İleride Backend API geldiğinde kullanılacak HTML Parser yardımcısı.
     */
    const parseEtsyHtml = (htmlText, originalUrl) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');

        const title = doc.querySelector('h1[data-buy-box-listing-title="true"]')?.textContent?.trim() || "Title Not Found";
        const price = doc.querySelector('p.wt-text-title-03')?.textContent?.trim() || "Price Not Found";
        const shopName = doc.querySelector('.wt-text-body-01 strong')?.textContent?.trim() || "Shop Not Found";
        const image = doc.querySelector('img.wt-max-width-full')?.getAttribute('src') || "";

        return {
            title,
            price,
            shopName,
            url: originalUrl,
            image
        };
    };

    return {
        validateEtsyUrl,
        fetchEtsyProductData
    };
})();