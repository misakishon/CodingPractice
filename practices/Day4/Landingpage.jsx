import React, { Component } from "react";

class Landingpage extends Component {
    // =========================================================================
    // 0. RESPONSIVE STATE (tracks screen width automatically on resize)
    // =========================================================================
    constructor(props) {
        super(props);
        this.state = {
            screenWidth: typeof window !== 'undefined' ? window.innerWidth : 1440
        };
        this.handleResize = this.handleResize.bind(this);
    }

    componentDidMount() {
        window.addEventListener('resize', this.handleResize);
    }

    componentWillUnmount() {
        window.removeEventListener('resize', this.handleResize);
    }

    handleResize() {
        this.setState({ screenWidth: window.innerWidth });
    }

    // Helper: tells every style method whether we are on mobile, tablet, laptop, or desktop
    getLayout() {
        const w = this.state.screenWidth;
        const isMobile = w < 640;
        const isTablet = w >= 640 && w < 960;
        const isStacked = w < 960; // Mobile & tablet stack card + phone vertically

        // Between 960px and 1260px, smoothly scale the tilted desktop scene so nothing clips
        const desktopScale = !isStacked && w < 1260 ? Math.max(0.74, (w - 48) / 1240) : 1;

        return { w, isMobile, isTablet, isStacked, desktopScale };
    }

    // =========================================================================
    // 1. OUTER BACKGROUND & RESPONSIVE STAGE
    // =========================================================================
    BackgroundDesign() {
        const { isMobile, isStacked } = this.getLayout();

        return {
            width: this.props.width || '100%',
            minHeight: this.props.height || '100vh',
            backgroundColor: this.props.background || (this.props.theme === 'green' ? '#043927' : 'white'),
            display: 'flex',
            justifyContent: 'center',
            alignItems: isStacked ? 'flex-start' : 'center',
            padding: isMobile ? '20px 14px 40px 14px' : isStacked ? '32px 24px 48px 24px' : '40px 24px',
            overflowX: 'hidden',
            overflowY: isStacked ? 'auto' : 'hidden',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
        };
    }

    StageDesign() {
        const { isStacked, desktopScale } = this.getLayout();

        if (isStacked) {
            return {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: '28px',
                width: '100%',
                maxWidth: '720px',
                position: 'relative'
            };
        }

        return {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `rotate(-3.5deg) scale(${desktopScale})`,
            transformOrigin: 'center center',
            position: 'relative',
            width: 'fit-content'
        };
    }

    // =========================================================================
    // 2. MAIN WHITE WEBPAGE CARD
    // =========================================================================
    componentDesign() {
        const { isMobile, isStacked } = this.getLayout();

        return {
            backgroundColor: '#FFFFFF',
            width: isStacked ? '100%' : '940px',
            height: isStacked ? 'auto' : '690px',
            padding: isMobile ? '20px 20px 0 20px' : isStacked ? '28px 32px 0 32px' : '28px 46px 0 46px',
            boxSizing: 'border-box',
            borderRadius: isMobile ? '16px' : '18px',
            boxShadow: '0 32px 80px rgba(0, 0, 0, 0.38)',
            overflow: 'hidden', // Crops giant "nod" cleanly along the bottom edge
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            position: 'relative',
            zIndex: 1
        };
    }

    // =========================================================================
    // 3. NAVBAR STYLES
    // =========================================================================
    HeaderDesign() {
        return {
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            position: 'relative',
            zIndex: 3
        };
    }

    NavDesign() {
        const { isMobile, isTablet } = this.getLayout();

        return {
            listStyle: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '12px' : isTablet ? '16px' : '26px',
            padding: 0,
            margin: 0,
            fontSize: '12px',
            fontWeight: '500',
            color: '#1E2924',
            letterSpacing: '-0.01em'
        };
    }

    designButton(type) {
        const { isMobile } = this.getLayout();

        const style = {
            Book: {
                backgroundColor: '#0B6141',
                color: '#FFFFFF',
                padding: isMobile ? '8px 14px' : '10px 20px',
                borderRadius: '999px',
                fontSize: isMobile ? '11.5px' : '12px',
                fontWeight: '600',
                cursor: 'pointer',
                border: 'none',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap'
            },
            Secondary: {
                backgroundColor: '#FFFFFF',
                color: '#111915',
                padding: isMobile ? '8px 14px' : '10px 20px',
                borderRadius: '999px',
                fontSize: isMobile ? '11.5px' : '12px',
                fontWeight: '600',
                cursor: 'pointer',
                border: '1px solid #D4DDD8',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap'
            },
            SignIn: {
                color: '#1E2924',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
            }
        };

        return style[type] || {};
    }

    // =========================================================================
    // 4. TEXT & HERO SECTION STYLES
    // =========================================================================
    DesignText(designText) {
        const { isMobile, isTablet } = this.getLayout();

        const style = {
            logo: {
                fontSize: '20px',
                fontWeight: '800',
                color: '#0B5D3F',
                letterSpacing: '-0.04em',
                marginRight: isMobile ? '0px' : isTablet ? '16px' : '42px'
            },
            title: {
                fontSize: isMobile ? '36px' : isTablet ? '48px' : '62px',
                fontWeight: '700',
                color: '#111915',
                lineHeight: '1.03',
                letterSpacing: '-0.045em',
                margin: isMobile || isTablet ? '0px' : '16px 0 0 0'
            },
            description: {
                fontSize: isMobile ? '13px' : '12.8px',
                lineHeight: '1.55',
                color: '#37443E',
                margin: '0 0 18px 0',
                fontWeight: '400',
                letterSpacing: '-0.01em'
            },
            approvedNote: {
                fontSize: isMobile ? '10.5px' : '12px',
                color: '#5A6962',
                marginBottom: isMobile ? '10px' : '20px',
                textAlign: 'center',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap'
            }
        };

        return style[designText] || {};
    }

    HeroRowDesign() {
        const { isMobile, isStacked } = this.getLayout();

        return {
            display: 'flex',
            flexDirection: isStacked ? 'column' : 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginTop: isMobile ? '28px' : isStacked ? '34px' : '44px',
            gap: isStacked ? '22px' : '24px',
            position: 'relative',
            zIndex: 3
        };
    }

    // =========================================================================
    // 5. FLOATING SLACK APPROVAL CARD STYLES
    // =========================================================================
    SlackCardDesign(part) {
        const { isStacked } = this.getLayout();

        const style = {
            card: {
                marginTop: '20px',
                width: isStacked ? '100%' : '330px',
                maxWidth: isStacked ? '380px' : 'none',
                backgroundColor: '#FFFFFF',
                border: '1px solid #EAEFED',
                borderRadius: '16px',
                padding: '15px 18px',
                boxShadow: '0 18px 42px rgba(5, 35, 24, 0.10), 0 2px 6px rgba(5, 35, 24, 0.04)'
            },
            topRow: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '10.5px',
                color: '#5C6B64',
                marginBottom: '8px'
            },
            heading: {
                fontSize: '13.5px',
                fontWeight: '700',
                color: '#111915',
                margin: '0 0 6px 0',
                letterSpacing: '-0.02em'
            },
            body: {
                fontSize: '11px',
                lineHeight: '1.5',
                color: '#4C5B54',
                margin: '0 0 13px 0'
            },
            highlight: {
                backgroundColor: '#E1FA66',
                color: '#111915',
                padding: '1px 5px',
                borderRadius: '3px',
                fontWeight: '500'
            },
            footer: {
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px'
            },
            pill: {
                backgroundColor: '#DFF861',
                color: '#0D3B28',
                fontSize: '10.5px',
                fontWeight: '700',
                padding: '6px 13px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
            },
            updated: {
                fontSize: '10.5px',
                color: '#6D7C75'
            }
        };

        return style[part] || {};
    }

    // =========================================================================
    // 6. GIANT BOTTOM "nod" WORDMARK & 3D LIME ORB (scales cleanly per screen)
    // =========================================================================
    nodContainerDesign() {
        const { isMobile, isTablet, isStacked } = this.getLayout();

        if (isStacked) {
            return {
                position: 'relative',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: isMobile ? '4px' : '8px',
                marginTop: isMobile ? '28px' : '36px',
                marginBottom: isMobile ? '-20px' : '-32px',
                width: '100%',
                zIndex: 1
            };
        }

        return {
            position: 'absolute',
            left: '36px',
            bottom: '-52px', // Crops the bottom curves of n, orb, and d cleanly like the image
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-end',
            gap: '10px',
            zIndex: 1
        };
    }

    designNOD(letter) {
        const { isMobile, isTablet } = this.getLayout();

        const letterSize = isMobile ? '145px' : isTablet ? '240px' : '410px';
        const orbSize = isMobile ? '106px' : isTablet ? '168px' : '252px';
        const checkSize = isMobile ? '22px' : isTablet ? '26px' : '32px';

        const style = {
            n: {
                fontSize: letterSize,
                fontWeight: '700',
                color: '#053D2A',
                margin: 0,
                lineHeight: '0.68',
                letterSpacing: isMobile ? '-6px' : '-14px',
                userSelect: 'none'
            },
            d: {
                fontSize: letterSize,
                fontWeight: '700',
                color: '#053D2A',
                margin: 0,
                lineHeight: '0.68',
                letterSpacing: isMobile ? '-6px' : '-14px',
                userSelect: 'none'
            },
            dotColumn: {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                marginBottom: isMobile ? '2px' : '6px'
            },
            dotRing: {
                width: orbSize,
                height: orbSize,
                borderRadius: '50%',
                border: '2px solid #0B583D',
                padding: isMobile ? '4px' : '7px',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            },
            dotOrb: {
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 38% 30%, #F7FFAC 0%, #E3FB6E 36%, #C8EE48 72%, #A6D632 100%)',
                boxShadow: 'inset -14px -18px 34px rgba(18, 72, 34, 0.18), inset 14px 14px 28px rgba(255, 255, 255, 0.55)'
            },
            dotCheck: {
                position: 'absolute',
                top: isMobile ? '6px' : '18px',
                right: isMobile ? '6px' : '18px',
                width: checkSize,
                height: checkSize,
                borderRadius: '50%',
                backgroundColor: '#E1FA63',
                border: isMobile ? '2px solid #FFFFFF' : '3px solid #FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)'
            }
        };

        return style[letter] || {};
    }

    // =========================================================================
    // 7. REALISTIC IPHONE FRAME & SCREEN STYLES (exact colors, spacing & avatars)
    // =========================================================================
    PhoneDesign(part) {
        const { isMobile, isStacked } = this.getLayout();

        const style = {
            wrapper: {
                position: 'relative',
                marginLeft: isStacked ? '0px' : '-44px',
                marginTop: isStacked ? '0px' : '64px',
                width: isMobile ? '100%' : 'auto',
                maxWidth: isMobile ? '310px' : 'none',
                zIndex: 4,
                flexShrink: 0
            },
            // Metallic matte dark titanium outer bezel
            frame: {
                width: isMobile ? '100%' : '274px',
                backgroundColor: '#161F1C',
                borderRadius: '44px',
                padding: '9px',
                border: '1.5px solid #3C4B45',
                boxShadow: '-12px 26px 56px rgba(0, 0, 0, 0.44), inset 0 0 0 1.5px rgba(255, 255, 255, 0.08)',
                position: 'relative'
            },
            // Side hardware buttons
            sideButtonMute: {
                position: 'absolute',
                left: '-3.5px',
                top: '84px',
                width: '3px',
                height: '20px',
                backgroundColor: '#2B3833',
                borderRadius: '2px 0 0 2px'
            },
            sideButtonVolUp: {
                position: 'absolute',
                left: '-3.5px',
                top: '118px',
                width: '3px',
                height: '36px',
                backgroundColor: '#2B3833',
                borderRadius: '2px 0 0 2px'
            },
            sideButtonVolDown: {
                position: 'absolute',
                left: '-3.5px',
                top: '162px',
                width: '3px',
                height: '36px',
                backgroundColor: '#2B3833',
                borderRadius: '2px 0 0 2px'
            },
            sideButtonPower: {
                position: 'absolute',
                right: '-3.5px',
                top: '138px',
                width: '3px',
                height: '50px',
                backgroundColor: '#2B3833',
                borderRadius: '0 2px 2px 0'
            },
            // Inner dark emerald OLED screen with subtle top-right emerald light
            screen: {
                background: 'linear-gradient(155deg, #174637 0%, #0D2E23 38%, #071F17 78%, #0A271E 100%)',
                borderRadius: '36px',
                padding: '12px 13px 10px 13px',
                color: '#FFFFFF',
                overflow: 'hidden'
            },
            statusBar: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '600',
                padding: '0 7px',
                marginBottom: '15px'
            },
            dynamicIsland: {
                width: '72px',
                height: '20px',
                backgroundColor: '#050807',
                borderRadius: '999px'
            },
            headerRow: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '14px',
                padding: '0 2px'
            },
            cardGlass: {
                backgroundColor: 'rgba(38, 82, 66, 0.50)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '11px 12px',
                marginBottom: '9px'
            },
            cardFeatured: {
                backgroundColor: 'rgba(35, 76, 61, 0.56)',
                border: '1px solid rgba(190, 232, 212, 0.22)',
                borderRadius: '16px',
                padding: '12px',
                marginBottom: '9px'
            },
            cardDark: {
                backgroundColor: 'rgba(8, 30, 22, 0.62)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '11px 12px',
                marginBottom: '14px'
            },
            cardTop: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px'
            },
            avatar: {
                width: '25px',
                height: '25px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: '700',
                letterSpacing: '-0.02em',
                flexShrink: 0
            },
            pillSmall: {
                backgroundColor: '#DFF861',
                color: '#073826',
                fontSize: '9px',
                fontWeight: '700',
                padding: '4.5px 9.5px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
            },
            pillFull: {
                backgroundColor: '#DFF861',
                color: '#073826',
                fontSize: '10.2px',
                fontWeight: '700',
                padding: '9px 12px',
                borderRadius: '999px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '10px'
            },
            blockedBadge: {
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#BDD1C9',
                fontSize: '8.8px',
                fontWeight: '500',
                padding: '4.5px 9px',
                borderRadius: '999px'
            },
            earlierRow: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '7px 2px',
                borderTop: '1px solid rgba(255, 255, 255, 0.07)',
                fontSize: '10.2px'
            },
            progressTrack: {
                width: '100%',
                height: '3.5px',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                borderRadius: '999px',
                overflow: 'hidden',
                marginTop: '6px'
            },
            progressFill: {
                width: '70%',
                height: '100%',
                backgroundColor: '#F3F7F5',
                borderRadius: '999px'
            },
            homeIndicator: {
                width: '88px',
                height: '3.5px',
                backgroundColor: 'rgba(255, 255, 255, 0.74)',
                borderRadius: '999px',
                margin: '12px auto 2px auto'
            }
        };

        return style[part] || {};
    }

    // =========================================================================
    // 8. CLEAN RENDER HELPER METHODS (Icons, Header, Hero, Big Nod, Phone)
    // =========================================================================
    renderCheckIcon(size = 10, color = '#073826') {
        return (
            <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
                <path
                    d="M2.2 6.2L4.8 8.8L9.8 3.4"
                    stroke={color}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        );
    }

    renderSlackIcon() {
        return (
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" style={{ marginRight: '5px' }}>
                <rect x="6" y="1" width="2" height="5" rx="1" fill="#1C2420" />
                <rect x="1" y="6" width="5" height="2" rx="1" fill="#1C2420" />
                <rect x="8" y="10" width="2" height="5" rx="1" fill="#1C2420" />
                <rect x="10" y="8" width="5" height="2" rx="1" fill="#1C2420" />
                <circle cx="11" cy="4.5" r="1.4" fill="#1C2420" />
                <circle cx="5" cy="11.5" r="1.4" fill="#1C2420" />
            </svg>
        );
    }

    renderStatusIcons() {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {/* Signal bars */}
                <svg width="13" height="9" viewBox="0 0 14 10" fill="none">
                    <rect x="0" y="6" width="2.2" height="4" rx="0.6" fill="#FFFFFF" />
                    <rect x="3.5" y="4" width="2.2" height="6" rx="0.6" fill="#FFFFFF" />
                    <rect x="7" y="2" width="2.2" height="8" rx="0.6" fill="#FFFFFF" />
                    <rect x="10.5" y="0" width="2.2" height="10" rx="0.6" fill="#FFFFFF" />
                </svg>
                {/* Wi-Fi */}
                <svg width="12" height="9" viewBox="0 0 14 10" fill="none">
                    <path d="M1 3.2C4.3 0.3 9.7 0.3 13 3.2" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                    <path d="M3.5 5.8C5.5 4.1 8.5 4.1 10.5 5.8" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                    <circle cx="7" cy="8.5" r="1.1" fill="#FFFFFF" />
                </svg>
                {/* Battery */}
                <svg width="18" height="9" viewBox="0 0 22 11" fill="none">
                    <rect x="0.8" y="0.8" width="17.5" height="9.4" rx="2.5" stroke="#FFFFFF" strokeWidth="1.2" />
                    <rect x="2.5" y="2.5" width="13" height="6" rx="1.2" fill="#FFFFFF" />
                    <rect x="19.5" y="3.5" width="1.8" height="4" rx="0.8" fill="#FFFFFF" />
                </svg>
            </div>
        );
    }

    renderHeader() {
        const { isMobile } = this.getLayout();

        return (
            <header style={this.HeaderDesign()}>
                <ul style={this.NavDesign()}>
                    <li style={this.DesignText('logo')}>nod</li>
                    {!isMobile && (
                        <>
                            <li>Cards</li>
                            <li>Policies</li>
                            <li>Approvals</li>
                            <li>Customers</li>
                            <li>Pricing</li>
                        </>
                    )}
                </ul>

                <ul style={this.NavDesign()}>
                    <li style={this.designButton('SignIn')}>Sign in</li>
                    <li style={this.designButton('Book')}>Book a demo</li>
                </ul>
            </header>
        );
    }

    renderSlackCard() {
        return (
            <div style={this.SlackCardDesign('card')}>
                <div style={this.SlackCardDesign('topRow')}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', fontWeight: '500' }}>
                        {this.renderSlackIcon()}
                        Nod in Slack
                    </span>
                    <span style={{ color: '#809088' }}>9:41</span>
                </div>

                <p style={this.SlackCardDesign('heading')}>
                    Lucia Ferrer asked you for €104 more
                </p>

                <p style={this.SlackCardDesign('body')}>
                    Hotel Linenhof, 2 nights. €52 a night over the €180 limit: trade fair week,{" "}
                    <span style={this.SlackCardDesign('highlight')}>
                        nothing under €180 near the client.
                    </span>
                </p>

                <div style={this.SlackCardDesign('footer')}>
                    <span style={this.SlackCardDesign('pill')}>
                        {this.renderCheckIcon(10, '#0D3B28')}
                        Approved with a hold, 9:52
                    </span>
                    <span style={this.SlackCardDesign('updated')}>updated from Nod</span>
                </div>
            </div>
        );
    }

    renderHero() {
        const { isStacked } = this.getLayout();

        return (
            <div style={this.HeroRowDesign()}>
                {/* Left column: Main headline */}
                <div style={{ width: isStacked ? '100%' : '54%' }}>
                    <h1 style={this.DesignText('title')}>
                        Spend, approved <br /> with a nod.
                    </h1>
                </div>

                {/* Right column: Description + CTA buttons + Slack card */}
                <div style={{ width: isStacked ? '100%' : '39%', paddingRight: isStacked ? '0px' : '10px' }}>
                    <p style={this.DesignText('description')}>
                        Corporate cards that know the policy before anyone pays. When a price runs over,
                        the request explains itself, and the manager approves in Slack or holds the dot in the app.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        <button style={this.designButton('Book')}>Book a demo</button>
                        <button style={this.designButton('Secondary')}>See how it works</button>
                    </div>

                    {this.renderSlackCard()}
                </div>
            </div>
        );
    }

    renderBigNod() {
        const { isMobile } = this.getLayout();

        return (
            <div style={this.nodContainerDesign()}>
                {/* Giant lowercase "n" */}
                <span style={this.designNOD('n')}>n</span>

                {/* Giant glowing 3D lime orb ("o") + caption above */}
                <div style={this.designNOD('dotColumn')}>
                    <div style={this.DesignText('approvedNote')}>
                        <strong style={{ color: '#111915', fontWeight: '700' }}>Approved</strong>{" "}
                        Lucia’s €104, 9:52
                    </div>
                    <div style={this.designNOD('dotRing')}>
                        <div style={this.designNOD('dotOrb')} />
                        <span style={this.designNOD('dotCheck')}>
                            {this.renderCheckIcon(isMobile ? 10 : 14, '#053D2A')}
                        </span>
                    </div>
                </div>

                {/* Giant lowercase "d" */}
                <span style={this.designNOD('d')}>d</span>
            </div>
        );
    }

    renderPhone() {
        const earlierItems = [
            { initials: 'OP', name: 'Oriol Puig', detail: 'Train to Madrid, approved 9:12', amount: '€86.00' },
            { initials: 'AR', name: 'Aina Roca', detail: 'Client lunch, approved 9:05', amount: '€64.50' }
        ];

        return (
            <div style={this.PhoneDesign('wrapper')}>
                <div style={this.PhoneDesign('frame')}>
                    {/* Physical side hardware buttons */}
                    <div style={this.PhoneDesign('sideButtonMute')} />
                    <div style={this.PhoneDesign('sideButtonVolUp')} />
                    <div style={this.PhoneDesign('sideButtonVolDown')} />
                    <div style={this.PhoneDesign('sideButtonPower')} />

                    <div style={this.PhoneDesign('screen')}>
                        {/* Status bar + Dynamic Island */}
                        <div style={this.PhoneDesign('statusBar')}>
                            <span>9:58</span>
                            <div style={this.PhoneDesign('dynamicIsland')} />
                            {this.renderStatusIcons()}
                        </div>

                        {/* Top screen title + MR user profile */}
                        <div style={this.PhoneDesign('headerRow')}>
                            <div>
                                <div style={{ fontSize: '18.5px', fontWeight: '700', letterSpacing: '-0.03em' }}>
                                    Nothing to approve
                                </div>
                                <div style={{ fontSize: '9.5px', color: '#89A89C', marginTop: '3px' }}>
                                    Design: 2 approved, 1 blocked
                                </div>
                            </div>
                            <div style={{ ...this.PhoneDesign('avatar'), width: '27px', height: '27px', backgroundColor: '#DFF863', color: '#053D2A' }}>
                                MR
                            </div>
                        </div>

                        {/* Card 1: Lucia Ferrer (LF) */}
                        <div style={this.PhoneDesign('cardGlass')}>
                            <div style={this.PhoneDesign('cardTop')}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ ...this.PhoneDesign('avatar'), backgroundColor: '#BDF584', color: '#053D2A' }}>
                                        LF
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '10.8px', fontWeight: '600' }}>Lucia Ferrer</div>
                                        <div style={{ fontSize: '8.8px', color: '#97B6AA', marginTop: '1px' }}>
                                            Hotel Linenhof, 2 nights
                                        </div>
                                    </div>
                                </div>
                                <span style={{ fontSize: '14.5px', fontWeight: '600', letterSpacing: '-0.02em' }}>
                                    +€104
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '9px' }}>
                                <span style={this.PhoneDesign('pillSmall')}>
                                    {this.renderCheckIcon(9, '#073826')}
                                    Approved with a hold, 9:52
                                </span>
                                <span style={{ fontSize: '8.5px', color: '#97B6AA' }}>Slack updated</span>
                            </div>
                        </div>

                        {/* Card 2: Pau Soler (PS) */}
                        <div style={this.PhoneDesign('cardFeatured')}>
                            <div style={this.PhoneDesign('cardTop')}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ ...this.PhoneDesign('avatar'), backgroundColor: '#DDEBE4', color: '#053D2A' }}>
                                        PS
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '10.8px', fontWeight: '600' }}>Pau Soler</div>
                                        <div style={{ fontSize: '8.8px', color: '#97B6AA', marginTop: '1px' }}>
                                            Figma, 2 editor seats
                                        </div>
                                    </div>
                                </div>
                                <span style={{ fontSize: '14.5px', fontWeight: '600', letterSpacing: '-0.02em' }}>
                                    €90<span style={{ fontSize: '8.5px', fontWeight: '400', color: '#97B6AA' }}> /mo</span>
                                </span>
                            </div>
                            <p style={{ fontSize: '9px', color: '#BBD4C9', lineHeight: '1.42', margin: '8px 0 0 0' }}>
                                Two designers start on Mon 23 Nov. Design's software budget has €1,240 left of €3,000.
                            </p>
                            <div style={this.PhoneDesign('pillFull')}>
                                {this.renderCheckIcon(10, '#073826')}
                                Approved in Slack, 9:58
                            </div>
                        </div>

                        {/* Card 3: Nil Camps (NC) */}
                        <div style={this.PhoneDesign('cardDark')}>
                            <div style={this.PhoneDesign('cardTop')}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ ...this.PhoneDesign('avatar'), backgroundColor: '#A6E8BD', color: '#053D2A' }}>
                                        NC
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '10.8px', fontWeight: '600' }}>Nil Camps</div>
                                        <div style={{ fontSize: '8.8px', color: '#97B6AA', marginTop: '1px' }}>
                                            Taxi to BCN airport, Fri
                                        </div>
                                    </div>
                                </div>
                                <span style={{ fontSize: '14.5px', fontWeight: '600', letterSpacing: '-0.02em' }}>
                                    €38.20
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '9px' }}>
                                <span style={this.PhoneDesign('blockedBadge')}>Blocked: needs Nil's receipt</span>
                                <span style={{ fontSize: '8.8px', fontWeight: '600', color: '#DCEFD0' }}>Nudge Nil</span>
                            </div>
                        </div>

                        {/* Earlier today section */}
                        <div style={{ fontSize: '9px', color: '#85A598', margin: '2px 0 6px 2px' }}>
                            Earlier today
                        </div>

                        {earlierItems.map((item) => (
                            <div key={item.initials} style={this.PhoneDesign('earlierRow')}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ ...this.PhoneDesign('avatar'), width: '21px', height: '21px', fontSize: '7.8px', backgroundColor: '#1B4234', color: '#A8C6BA' }}>
                                        {item.initials}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '10.2px' }}>{item.name}</div>
                                        <div style={{ fontSize: '8.4px', color: '#85A598', marginTop: '1px' }}>
                                            {item.detail}
                                        </div>
                                    </div>
                                </div>
                                <strong style={{ fontSize: '10.8px', fontWeight: '600' }}>{item.amount}</strong>
                            </div>
                        ))}

                        {/* Bottom Q4 travel budget bar */}
                        <div style={{ marginTop: '13px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8.6px', color: '#89A89C' }}>
                                <span>Design, Q4 travel</span>
                                <span>
                                    <strong style={{ color: '#FFFFFF', fontWeight: '700' }}>€3,376</strong> left of €12,000
                                </span>
                            </div>
                            <div style={this.PhoneDesign('progressTrack')}>
                                <div style={this.PhoneDesign('progressFill')} />
                            </div>
                        </div>

                        {/* Bottom iPhone Home Indicator */}
                        <div style={this.PhoneDesign('homeIndicator')} />
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================================
    // 9. MAIN RENDER (simple top-to-bottom overview)
    // =========================================================================
    render() {
        return (
            <section style={this.BackgroundDesign()}>
                <div style={this.StageDesign()}>
                    {/* Left / Top: White webpage card */}
                    <div style={this.componentDesign()}>
                        {this.renderHeader()}
                        {this.renderHero()}
                        {this.renderBigNod()}
                    </div>

                    {/* Right / Bottom: Realistic iPhone mockup */}
                    {this.renderPhone()}
                </div>
            </section>
        );
    }
}

export default Landingpage;
