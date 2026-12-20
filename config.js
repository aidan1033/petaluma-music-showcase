window.PMS_CONFIG = {
  // Address of the Google Apps Script web app that receives every form.
  formEndpoint: "https://script.google.com/macros/s/AKfycbwYe-wywYJg8AveJVxyCJbNv_6aX3HUP5AmTujE6e0eet_gtfhxCDKabaWLS0ZA-EjD/exec",
  contactEmail: "info@petalumamusicshowcase.com",
  applicationsOpen: "2027-01-22T00:00:00-08:00",
  applicationsClose: "2027-02-12T23:59:00-08:00",
  instagram: "",
  facebook: "",
  links: {
    pcm: "https://petaluma.media/",
    rivetti: "https://www.rivettirealestate.com/",
    kpca: "https://petaluma.fm/",
    pmf: "https://petalumamusicfestival.org/"
  },
  // Ticket links per show (n1 Big Easy, n2 Old Caz, n3 Phoenix, n4 Lagunitas, n5 Mystic).
  tickets: { n1: "", n2: "", n3: "", n4: "", n5: "" },
  // Sponsors as they sign on. level: presenting, founding, showcase or community.
  // Each one fills a cup on the sponsor cartons. { name, level, logo, url }
  sponsors: [],
  // Pages and sections that stay hidden until there's something to show.
  features: { lineup: false, press: false, judges: false },
  // Filled in as they're announced: { name, about, photo, link }
  judges: [],
  // { name, hometown, about, photo, link, night }
  bands: [],
  // { outlet, title, url, date }
  press: []
};
