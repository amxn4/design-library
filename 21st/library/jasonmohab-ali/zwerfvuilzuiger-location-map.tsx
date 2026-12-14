export default function ZwerfvuilzuigerLocationMap() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <span className="mb-4 inline-block bg-[#0054A1] px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white">
            Locatie
          </span>
          <h2 className="text-3xl font-black text-gray-950 sm:text-4xl">Zwerfvuilzuiger kopen bij Cleantotaal</h2>
          <div className="mt-6 space-y-5 text-gray-700">
            <div>
              <p className="font-black text-gray-950">Adres</p>
              <p>Boonsweg 109</p>
              <p>3274 LH Heinenoord</p>
              <p>Nederland</p>
            </div>
            <div>
              <p className="font-black text-gray-950">Openingstijden</p>
              <p>Maandag t/m vrijdag van 08:00 tot 17:00 uur. Voor storingen is Cleantotaal 24/7 bereikbaar.</p>
            </div>
            <div>
              <p className="font-black text-gray-950">Contact</p>
              <p>+31 78 610 60 82</p>
              <p>info@zwerfvuilzuiger.nl</p>
            </div>
          </div>
          <a href="https://www.google.com/maps/search/?api=1&query=Cleantotaal%20B.V.%20Boonsweg%20109%203274%20LH%20Heinenoord" className="mt-7 inline-flex h-12 items-center justify-center bg-[#0054A1] px-7 text-sm font-black uppercase tracking-widest text-white">
            Route bekijken
          </a>
        </div>
        <div className="overflow-hidden border border-gray-200 shadow-sm">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d1071002.027826549!2d3.2811642260448313!3d51.42905995698489!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xafe7122ac494a259%3A0x7d0c3afa40ffd978!2sCleantotaal%20B.V.!5e0!3m2!1sen!2snl!4v1776426472644!5m2!1sen!2snl"
            width="1080"
            height="420"
            style={{ border: 0, width: "100%", height: "420px" }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Cleantotaal B.V. locatie - Boonsweg 109, Heinenoord"
          />
        </div>
      </div>
    </section>
  )
}
