import { useEffect } from "react";

const GA_MEASUREMENT_ID = "G-HGNRVL95D9";
const GoogleAnalytics = () => {
  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    if (document.getElementById("ga-gtag-script")) return;

    const script1 = document.createElement("script");
    script1.id = "ga-gtag-script";
    script1.async = true;
    script1.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script1);

    const script2 = document.createElement("script");
    script2.id = "ga-gtag-config";
    script2.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA_MEASUREMENT_ID}');
    `;
    document.head.appendChild(script2);
  }, []);

  return null;
};

<<<<<<< HEAD
export default GoogleAnalytics;
=======
export default GoogleAnalytics;
>>>>>>> 2c83e272ea445a7c628f65793f8401446821afd7
