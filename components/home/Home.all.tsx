import Categories from "./Categories";
import FeaturedProducts from "./FeaturedProducts";
import HealthProducts from "./HealthProducts";
import Hero from "./Hero";
import MobileSearch from "./MobileSearch";
import MobileSlides from "./MobileSlides";
import Newsletter from "./Newsletter";
import PromoBanner from "./PromoBanner";
import Reviews from "./Reviews";
import ShowroomBanner from "./ShowroomBanner";
import WhyChooseUs from "./WhyChooseUs";

export default function HomeAll() {
    return (
        <>
            {/* Desktop/tablet hero — full-width, outside container (background image).
                On mobile the compact <MobileSlides /> replaces it. */}
            <div className="hidden md:block">
                <Hero />
            </div>

            {/* Mobile order: nav → search/filter → categories → slides → products */}
            <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 w-full">
                <MobileSearch />
                <Categories />
                <MobileSlides />
                <FeaturedProducts />
                <PromoBanner />
                <WhyChooseUs />
                <ShowroomBanner />
                <HealthProducts />
                <Reviews />
                <Newsletter />
            </div>
        </>
    );
}
