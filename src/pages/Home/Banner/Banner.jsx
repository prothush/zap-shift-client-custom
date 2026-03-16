import React from 'react';

import { Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import './styles.css';

import bannerOne from "../../../assets/banner/banner1.png"
import bannerTwo from "../../../assets/banner/banner2.png"
import bannerThree from "../../../assets/banner/banner3.png"

const Banner = () => {
    return (
        <div className='h-96 mt-5'>
            <Swiper
                spaceBetween={30}
                pagination={{
                    clickable: true,
                }}
                modules={[Pagination]}
                className="mySwiper rounded-2xl"
            >
                <SwiperSlide>
                    <img src={bannerOne} alt="" />
                </SwiperSlide>
                <SwiperSlide>
                    <img src={bannerTwo} alt="" />
                </SwiperSlide>
                <SwiperSlide>
                    <img src={bannerThree} alt="" />
                </SwiperSlide>

            </Swiper>
        </div>
    );
};

export default Banner;