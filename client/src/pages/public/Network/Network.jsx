import React, { useState } from 'react';
import { Receipt } from 'lucide-react';
import LeadGeneration from '../.././../components/common/LeadGeneration';
const cities = [{
  name: 'Hyderabad',
  keywords: ['Apartment', 'Modular Kitchen', 'Master Bedroom', 'Living Room', 'Villa', 'Pooja Room', 'Study Room', 'Walk In Wardrobes', 'Guest Bedroom', 'Children Room', 'Parents Room', 'Dining Room', 'Island Kitchen', 'Straight Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'U Shaped Kitchen', 'Swing Door Wardrobe', 'Sliding Wardrobe', 'Foyer Area', 'Balcony Design', 'False Ceiling', 'TV Unit Design', 'Office Interior', 'Home Theater', 'Bathroom Design', 'Storage Solutions', 'Lighting Design', 'Wall Paneling', 'Flooring', 'Painting', 'Renovation', 'Commercial Design', 'Retail Interior', 'Office Cubicles', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Interior', 'Lobby Design', 'Gym Interior', 'Salon Interior', 'Spa Interior', 'Clinic Interior', 'Showroom Design', 'Warehouse Interior', 'Industrial Design', 'Corporate Office', 'Executive Cabin']
}, {
  name: 'Bangalore',
  keywords: ['Luxury Apartment', 'Modern Kitchen', 'Space Saving Furniture', 'Minimalist Bedroom', 'Home Office', 'Kitchen Renovation', 'Premium Villa', 'Custom Wardrobes', 'Wall Decor', 'Interior Lighting', 'Modular Solutions', 'Living Area', 'Dining Setup', 'Pooja Unit', 'Balcony Setup', 'False Ceiling', 'TV Wall', 'Kids Room', 'Guest Room', 'Master Suite', 'Home Decor', 'Floor Planning', '3D Design', 'Modular Cabinets', 'Kitchen Island', 'Parallel Kitchen', 'L Shape Kitchen', 'U Shape Kitchen', 'Straight Kitchen', 'Walk-in Closet', 'Swing Door Wardrobe', 'Sliding Wardrobe', 'Foyer Design', 'Study Setup', 'Home Theater', 'Bathroom Interiors', 'Storage Units', 'Wallpaper', 'Flooring Work', 'Paint Job', 'Renovation Services', 'Commercial Spaces', 'Office Design', 'Reception Interior', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Lobby', 'Showroom Interior', 'Clinic Design']
}, {
  name: 'Mumbai',
  keywords: ['2BHK Interior', 'Compact Kitchen', 'Studio Apartment', 'Modular Wardrobe', 'Living Room Design', 'Bedroom Interior', 'Bathroom Renovation', 'False Ceiling', 'Pooja Corner', 'Home Office', 'Balcony Garden', 'TV Unit', 'Loft Design', 'Wall Paneling', 'Flooring', 'Lighting Design', 'Foyer Design', 'Dining Area', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Storage Solutions', 'Modular Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Island Kitchen', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Home Theater', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Room', 'Lobby Design', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Spa Design', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Executive Cabin', 'Coworking Space', 'Renovation', 'Painting', 'Wallpaper', 'Commercial Interior']
}, {
  name: 'Delhi',
  keywords: ['Builder Floor Interior', 'Independent House', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Room', 'Guest Bedroom', 'Parents Bedroom', 'Master Suite', 'Dining Area', 'Foyer Design', 'Balcony Design', 'False Ceiling', 'TV Unit', 'Wall Decor', 'Wardrobe Design', 'Swing Door Wardrobe', 'Sliding Wardrobe', 'Walk In Closet', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'U Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Renovation', 'Office Design', 'Reception Interior', 'Conference Room', 'Cabin Design', 'Cafe Design', 'Restaurant Interior', 'Hotel Lobby', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Spa Interior', 'Clinic Design', 'Gym Interior', 'Commercial Interior', 'Corporate Office', 'Coworking Space', 'Industrial Design']
}, {
  name: 'Chennai',
  keywords: ['Apartment Interior', 'Villa Design', 'Modular Kitchen', 'Bedroom Interior', 'Living Area', 'Pooja Room', 'Study Room', 'Kids Bedroom', 'Guest Room', 'Dining Design', 'Foyer Area', 'Balcony Decor', 'False Ceiling', 'TV Unit Design', 'Wall Paneling', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Swing Door Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'U Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Renovation', 'Bathroom Design', 'Office Interior', 'Reception Area', 'Conference Room', 'Cabin Design', 'Cafe Interior', 'Restaurant Design', 'Hotel Interior', 'Showroom Design', 'Retail Interior', 'Salon Interior', 'Spa Design', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Coworking Space', 'Commercial Design', 'Industrial Interior']
}, {
  name: 'Pune',
  keywords: ['Flat Interior', 'Row House Design', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Corner', 'Study Area', 'Kids Room', 'Guest Bedroom', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Setup', 'False Ceiling', 'TV Unit', 'Wall Decor', 'Modular Wardrobe', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Swing Door Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'U Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Room', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Spa Design', 'Clinic Interior', 'Gym Interior', 'Corporate Office', 'Executive Cabin', 'Coworking Space', 'Commercial Interior']
}, {
  name: 'Kolkata',
  keywords: ['Flat Interior', 'Traditional Home', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Decor', 'False Ceiling', 'TV Unit', 'Wall Paneling', 'Wardrobe Design', 'Walk In Closet', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Lobby', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Spa Interior', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Coworking Space', 'Commercial Design', 'Industrial Interior', 'Executive Cabin']
}, {
  name: 'Ahmedabad',
  keywords: ['Apartment Interior', 'Bungalow Design', 'Modular Kitchen', 'Bedroom Interior', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Room', 'Guest Bedroom', 'Master Suite', 'Dining Design', 'Foyer Area', 'Balcony Design', 'False Ceiling', 'TV Unit Design', 'Wall Decor', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Swing Door Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'U Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Renovation', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Lobby', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Clinic Interior', 'Corporate Office', 'Coworking Space', 'Commercial Interior', 'Gym Design', 'Storage Solutions', 'Bathroom Design', 'Wallpaper', 'Executive Cabin']
}, {
  name: 'Jaipur',
  keywords: ['Haveli Interior', 'Modern Apartment', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Room', 'Study Area', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Decor', 'False Ceiling', 'TV Unit', 'Wall Paneling', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Interior', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Spa Interior', 'Clinic Interior', 'Corporate Office', 'Commercial Design', 'Coworking Space', 'Executive Cabin', 'Gym Interior']
}, {
  name: 'Surat',
  keywords: ['Flat Interior', 'Penthouse Design', 'Modular Kitchen', 'Bedroom Interior', 'Living Area', 'Pooja Corner', 'Study Room', 'Kids Room', 'Guest Bedroom', 'Master Suite', 'Dining Design', 'Foyer Area', 'Balcony Setup', 'False Ceiling', 'TV Unit', 'Wall Decor', 'Wardrobe Design', 'Walk In Closet', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'U Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Renovation', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Lobby', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Coworking Space', 'Commercial Interior', 'Storage Solutions', 'Bathroom Design', 'Wallpaper', 'Executive Cabin']
}, {
  name: 'Lucknow',
  keywords: ['Apartment Interior', 'Independent House', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Decor', 'False Ceiling', 'TV Unit Design', 'Wall Paneling', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Interior', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Clinic Interior', 'Corporate Office', 'Commercial Design', 'Coworking Space', 'Executive Cabin', 'Gym Interior']
}, {
  name: 'Noida',
  keywords: ['Flat Interior', 'Society Apartment', 'Modular Kitchen', 'Bedroom Interior', 'Living Room', 'Pooja Room', 'Study Area', 'Kids Room', 'Guest Bedroom', 'Master Suite', 'Dining Design', 'Foyer Area', 'Balcony Design', 'False Ceiling', 'TV Unit', 'Wall Decor', 'Modular Wardrobe', 'Walk In Closet', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'U Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Renovation', 'Office Interior', 'Reception Design', 'Conference Room', 'Cabin Design', 'Cafe Design', 'Restaurant Interior', 'Hotel Room', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Clinic Interior', 'Gym Interior', 'Corporate Office', 'Coworking Space', 'Commercial Interior', 'Storage Solutions', 'Bathroom Design', 'Wallpaper', 'Executive Cabin']
}, {
  name: 'Gurgaon',
  keywords: ['High Rise Apartment', 'Duplex Interior', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Corner', 'Home Office', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Setup', 'False Ceiling', 'TV Unit', 'Wall Paneling', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Lobby', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Spa Interior', 'Clinic Interior', 'Corporate Office', 'Commercial Design', 'Coworking Space', 'Executive Cabin', 'Gym Interior']
}, {
  name: 'Indore',
  keywords: ['Apartment Interior', 'Bungalow Design', 'Modular Kitchen', 'Bedroom Interior', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Room', 'Guest Bedroom', 'Master Suite', 'Dining Design', 'Foyer Area', 'Balcony Decor', 'False Ceiling', 'TV Unit', 'Wall Decor', 'Wardrobe Design', 'Walk In Closet', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Renovation', 'Bathroom Design', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Lobby', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Coworking Space', 'Commercial Interior', 'Storage Solutions', 'Wallpaper', 'Executive Cabin']
}, {
  name: 'Kochi',
  keywords: ['Kerala Style Interior', 'Modern Apartment', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Room', 'Study Area', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Garden', 'False Ceiling', 'TV Unit', 'Wall Paneling', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Interior', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Spa Interior', 'Clinic Interior', 'Corporate Office', 'Commercial Design', 'Coworking Space', 'Executive Cabin', 'Gym Interior']
}, {
  name: 'Chandigarh',
  keywords: ['Independent House', 'Sector Flat', 'Modular Kitchen', 'Bedroom Interior', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Room', 'Guest Bedroom', 'Master Suite', 'Dining Design', 'Foyer Area', 'Balcony Decor', 'False Ceiling', 'TV Unit Design', 'Wall Decor', 'Wardrobe Design', 'Walk In Closet', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Renovation', 'Bathroom Design', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Interior', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Coworking Space', 'Commercial Interior', 'Storage Solutions', 'Wallpaper', 'Executive Cabin']
}, {
  name: 'Nagpur',
  keywords: ['Apartment Interior', 'Villa Design', 'Modular Kitchen', 'Bedroom Design', 'Living Area', 'Pooja Room', 'Study Area', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Setup', 'False Ceiling', 'TV Unit', 'Wall Paneling', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Interior', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Clinic Interior', 'Corporate Office', 'Commercial Design', 'Coworking Space', 'Executive Cabin', 'Gym Interior']
}, {
  name: 'Visakhapatnam',
  keywords: ['Apartment Interior', 'Beach Villa', 'Modular Kitchen', 'Bedroom Design', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Room', 'Guest Bedroom', 'Master Suite', 'Dining Design', 'Foyer Area', 'Balcony Decor', 'False Ceiling', 'TV Unit', 'Wall Decor', 'Wardrobe Design', 'Walk In Closet', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Renovation', 'Bathroom Design', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Lobby', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Coworking Space', 'Commercial Interior', 'Storage Solutions', 'Wallpaper', 'Executive Cabin']
}, {
  name: 'Bhopal',
  keywords: ['Flat Interior', 'Independent House', 'Modular Kitchen', 'Bedroom Interior', 'Living Room', 'Pooja Room', 'Study Room', 'Kids Bedroom', 'Guest Room', 'Master Bedroom', 'Dining Area', 'Foyer Design', 'Balcony Decor', 'False Ceiling', 'TV Unit Design', 'Wall Paneling', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shaped Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Wallpaper', 'Storage Solutions', 'Bathroom Design', 'Renovation', 'Office Interior', 'Reception Area', 'Conference Room', 'Cafe Interior', 'Restaurant Design', 'Hotel Interior', 'Showroom Design', 'Retail Interior', 'Salon Design', 'Clinic Interior', 'Corporate Office', 'Commercial Design', 'Coworking Space', 'Executive Cabin', 'Gym Interior']
}, {
  name: 'Patna',
  keywords: ['Apartment Interior', 'Builder Floor', 'Modular Kitchen', 'Bedroom Design', 'Living Area', 'Pooja Room', 'Study Area', 'Kids Room', 'Guest Bedroom', 'Master Suite', 'Dining Design', 'Foyer Area', 'Balcony Design', 'False Ceiling', 'TV Unit', 'Wall Decor', 'Wardrobe Design', 'Walk In Wardrobe', 'Sliding Wardrobe', 'Island Kitchen', 'Parallel Kitchen', 'L Shape Kitchen', 'Straight Kitchen', 'Home Theater', 'Lighting Design', 'Flooring', 'Painting', 'Renovation', 'Bathroom Design', 'Office Interior', 'Reception Design', 'Conference Room', 'Cafe Design', 'Restaurant Interior', 'Hotel Lobby', 'Showroom Interior', 'Retail Design', 'Salon Interior', 'Clinic Interior', 'Gym Design', 'Corporate Office', 'Coworking Space', 'Commercial Interior', 'Storage Solutions', 'Wallpaper', 'Executive Cabin']
}];
export default function CityInteriorServices() {
  const [activeCity, setActiveCity] = useState(cities[0]);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteSource, setQuoteSource] = useState('');
  const openQuote = keyword => {
    setQuoteSource(`${keyword} Interior Designers in ${activeCity.name}`);
    setShowQuoteModal(true);
  };
  return <>
      <div className="min-h-screen bg-babyblossom">
        
        <div className="bg-babyblossom border-b border-gray-200 sticky top-0 z-10 shadow-sm pt-24">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-obsidianplum">🏠 SERVICES PLACE</h1>
              <button onClick={() => openQuote('Interior Design')} className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-creamypeach-dark text-white text-[11px] font-bold uppercase tracking-[0.18em] rounded-full hover:bg-obsidianplum transition-all">
                <Receipt size={13} /> Get Free Quote
              </button>
            </div>

            
            <div className="overflow-x-auto pb-1 -mb-1">
              <div className="flex gap-2 w-max px-1">
                {cities.map(city => <button key={city.name} onClick={() => setActiveCity(city)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border ${activeCity.name === city.name ? 'bg-creamypeach text-white border-creamypeach-dark shadow-sm' : 'bg-babyblossom text-white border-gray-200 hover:border-creamypeach hover:text-creamypeach'}`}>
                    {city.name}
                  </button>)}
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1 bg-creamypeach rounded-full" />
              <div>
                <h2 className="text-xl font-bold text-obsidianplum">
                  Interior Designers in {activeCity.name}
                </h2>
                <p className="text-sm text-greycarmine">
                  {activeCity.keywords.length} services · Click any card to get a free quote
                </p>
              </div>
            </div>
            <button onClick={() => openQuote('Interior Design')} className="md:hidden flex items-center gap-1.5 px-4 py-2 bg-creamypeach-dark text-white text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-obsidianplum transition-all">
              <Receipt size={11} /> Quote
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
            {activeCity.keywords.map((keyword, index) => <div key={index} onClick={() => openQuote(keyword)} className="bg-babyblossom border border-onionwhite rounded-xl p-8 hover:border-creamypeach hover:shadow-md transition-all duration-200 cursor-pointer group">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-creamypeach mt-1.5 flex-shrink-0 group-hover:bg-creamypeach transition-colors" />
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium leading-snug group-hover:text-creamypeach transition-colors">
                      {keyword} Interior Designers in {activeCity.name}
                    </p>
                    <p className="text-[11px] text-creamypeach font-semibold mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      Get Free Quote →
                    </p>
                  </div>
                </div>
              </div>)}
          </div>
        </div>
      </div>
   <LeadGeneration isOpen={showQuoteModal} onClose={() => setShowQuoteModal(false)} source={quoteSource} />
    </>;
}
