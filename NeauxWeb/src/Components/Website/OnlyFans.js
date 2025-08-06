import React, { useEffect, useState } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import Header from './Shared/Header';
import Footer from './Shared/Footer';

const Title_F = (
    <React.Fragment>
        <Helmet>
            <title>NeauxPro – OnlyFans</title>
        </Helmet>
    </React.Fragment>
)

const OnlyFans = ({ mobile }) => {
    if (mobile === true) {
        return (
            <HelmetProvider>
                {Title_F}
                <Header mobile={mobile} />
                <div id="ONLYFANS-Body" className="SHARED-Content">

                </div>
                <Footer />
            </HelmetProvider>
        )
    } else {
        return (
            <HelmetProvider>
                {Title_F}
                <Header mobile={mobile} />
                <div id="ONLYFANS-Body" className="SHARED-Content SHARED-PageWrapper">

                </div>
                <Footer />
            </HelmetProvider>
        )
    }
};

export default OnlyFans;