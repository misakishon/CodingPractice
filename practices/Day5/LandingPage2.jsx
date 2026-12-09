import React, { Component } from "react";
import Imagebackground from "./hero-background.png";

class LandingPage2 extends Component {
    constructor(layout) {
        super(layout);
        this.state = {
            width: typeof window !== "undefined" ? window.innerWidth : 1440,
            height: typeof window !== "undefined" ? window.innerHeight : 900
        };

        this.handleResize = this.handleResize.bind(this);
    }

    componentDidMount() {
        window.addEventListener("resize", this.handleResize);
    }

    componentWillUnmount() {
        window.removeEventListener("resize", this.handleResize);
    }

    handleResize() {
        this.setState({
            width: window.innerWidth,
            height: window.innerHeight
        });
    }

    // =========================================================================
    // 1. RESPONSIVE LAYOUT MANIPULATION (Phone / Tablet / Desktop)
    // =========================================================================
    getlayout() {
        const { width } = this.state;

        // Phone (< 576px)
        if (width < 576) {
            return {
                mode: "phone",
                isStacked: true,
                titleSize: "34px",
                headerGap: "10px",
                headerPadding: "8px 16px",
                heroMarginTop: "32px",
                cardWidth: "100%"
            };
        }

        // Tablet (576px - 991px)
        if (width < 992) {
            return {
                mode: "tablet",
                isStacked: true,
                titleSize: "48px",
                headerGap: "18px",
                headerPadding: "9px 24px",
                heroMarginTop: "42px",
                cardWidth: "320px"
            };
        }

        // Desktop or Laptop (>= 992px)
        const isShortScreen = this.state.height < 800;
        return {
            mode: "desktop",
            isStacked: false,
            titleSize: width < 1200 || isShortScreen ? "56px" : "68px",
            headerGap: "24px",
            headerPadding: "8px 28px",
            heroMarginTop: isShortScreen ? "24px" : "40px",
            cardWidth: "268px"
        };
    }

    // =========================================================================
    // 2. BACKGROUND IMAGE & SUBTLE BOTTOM WHITE FADE
    // =========================================================================
    BackGroundesing() {
        const { isStacked, mode } = this.getlayout();

        // Crisp, unblurred background photo (full house + swimming pool + sky)
        const bgSize = mode === "phone" ? "cover" : "100% auto";

        return {
            position: "relative",
            overflow: "hidden",
            width: "100%",
            height: isStacked ? "auto" : "100vh",
            minHeight: isStacked ? "100vh" : "700px",
            maxHeight: isStacked ? "none" : "980px",
            backgroundColor: "#0E7CD2",
            backgroundImage: `url(${Imagebackground})`,
            backgroundSize: bgSize,
            backgroundPosition: "center bottom",
            backgroundRepeat: "no-repeat",
            padding: isStacked ? "22px 16px 88px 16px" : "24px 32px 44px 32px",
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        };
    }

    // Light bottom mist only — keeps the swimming pool sharp while fading cleanly into white
    ButtonBackGroundDesing() {
        return {
            className: "position-absolute bottom-0 start-0 w-100 pe-none",
            style: {
                height: "90px",
                zIndex: 2,
                backdropFilter: "blur(0.6px)",
                WebkitBackdropFilter: "blur(0.6px)",
                background:
                    "linear-gradient(to bottom, rgba(255, 255, 255, 0) 0%, rgba(248, 249, 250, 0.32) 50%, rgba(248, 249, 250, 0.85) 82%, rgba(248, 249, 250, 1) 100%)",
                maskImage: "linear-gradient(to bottom, transparent 0%, black 65%)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 65%)"
            }
        };
    }

    // =========================================================================
    // 3. FLOATING GLASS NAVBAR (headerDesign)
    // =========================================================================
    headerDesign(part = "nav") {
        const { headerGap, headerPadding, mode } = this.getlayout();

        const styles = {
            nav: {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: headerGap,
                padding: headerPadding,
                borderRadius: "999px",
                background: "rgba(255, 255, 255, 0.16)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                border: "1px solid rgba(255, 255, 255, 0.42)",
                boxShadow: "0 10px 30px rgba(8, 52, 92, 0.12)",
                position: "relative",
                zIndex: 4
            },
            link: {
                color: "rgba(255, 255, 255, 0.94)",
                fontSize: mode === "phone" ? "11.5px" : "13px",
                fontWeight: "400",
                textDecoration: "none",
                cursor: "pointer",
                letterSpacing: "0.01em"
            },
            dot: {
                width: "3px",
                height: "3px",
                borderRadius: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.65)",
                display: mode === "phone" ? "none" : "inline-block"
            },
            logoBadge: {
                width: "30px",
                height: "30px",
                borderRadius: "9px",
                backgroundColor: "rgba(255, 255, 255, 0.92)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(10, 45, 90, 0.15)"
            }
        };

        return styles[part] || {};
    }

    // =========================================================================
    // 4. HERO TYPOGRAPHY (contentDesign)
    // =========================================================================
    contentDesign(type) {
        const { titleSize, heroMarginTop } = this.getlayout();

        const styles = {
            wrapper: {
                marginTop: heroMarginTop,
                textAlign: "center",
                position: "relative",
                zIndex: 4
            },
            title: {
                fontSize: titleSize,
                fontWeight: "300",
                lineHeight: "1.1",
                letterSpacing: "-0.03em",
                color: "#FFFFFF",
                fontFamily: "'Inter', sans-serif",
                margin: 0,
                textShadow: "0 4px 24px rgba(10, 62, 118, 0.18)"
            },
            italicWord: {
                fontSize: titleSize,
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontWeight: "400",
                letterSpacing: "-0.01em",
                color: "#FFFFFF"
            },
            subtitle: {
                fontSize: "18px",
                color: "#333333",
                fontFamily: "'Inter', sans-serif"
            }
        };

        return styles[type] || {};
    }

    // =========================================================================
    // 5. GLOSSY DARK PILL BUTTON (buttonDesign)
    // =========================================================================
    buttonDesign() {
        return {
            marginTop: "24px",
            padding: "13px 32px",
            borderRadius: "999px",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            background: "linear-gradient(180deg, #2A2F35 0%, #0E1013 100%)",
            color: "#FFFFFF",
            fontSize: "14px",
            fontWeight: "500",
            letterSpacing: "0.01em",
            cursor: "pointer",
            boxShadow:
                "0 14px 28px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.25)"
        };
    }

    // =========================================================================
    // 6. LEFT GLASS CARD — OCCUPANCY RATE (cardDesign)
    // =========================================================================
    cardDesign(part = "card") {
        const { isStacked, cardWidth } = this.getlayout();

        const styles = {
            card: {
                position: isStacked ? "relative" : "absolute",
                top: isStacked ? "auto" : "33%",
                left: isStacked ? "auto" : "9.5%",
                width: cardWidth,
                maxWidth: "310px",
                padding: "18px 20px",
                borderRadius: "20px",
                background: "rgba(255, 255, 255, 0.52)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid rgba(255, 255, 255, 0.65)",
                boxShadow: "0 20px 45px rgba(10, 35, 65, 0.16)",
                zIndex: 4
            },
            header: {
                fontSize: "12.5px",
                fontWeight: "600",
                color: "#1B2430"
            },
            calloutBadge: {
                position: "absolute",
                backgroundColor: "rgba(255, 255, 255, 0.94)",
                color: "#1F2937",
                fontSize: "8.5px",
                fontWeight: "700",
                padding: "2px 6px",
                borderRadius: "999px",
                boxShadow: "0 3px 8px rgba(0, 0, 0, 0.1)"
            },
            legendLabel: {
                fontSize: "10px",
                color: "#516070",
                lineHeight: "1.2"
            },
            legendValue: {
                fontSize: "15px",
                fontWeight: "600",
                color: "#141B24",
                lineHeight: "1.2",
                marginTop: "2px"
            }
        };

        return styles[part] || {};
    }

    // =========================================================================
    // 7. RIGHT GLASS CARD — BRUCE WALKER PORTFOLIO (secondCardDesing)
    // =========================================================================
    secondCardDesing(part = "card") {
        const { isStacked } = this.getlayout();

        const styles = {
            card: {
                position: isStacked ? "relative" : "absolute",
                top: isStacked ? "auto" : "45%",
                right: isStacked ? "auto" : "5%",
                width: isStacked ? "100%" : "326px",
                maxWidth: "340px",
                padding: "15px 18px",
                borderRadius: "18px",
                background: "rgba(255, 255, 255, 0.56)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid rgba(255, 255, 255, 0.68)",
                boxShadow: "0 20px 45px rgba(10, 35, 65, 0.18)",
                zIndex: 4
            },
            avatar: {
                width: "22px",
                height: "22px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #4B5563 0%, #1F2937 100%)",
                color: "#FFFFFF",
                fontSize: "9px",
                fontWeight: "700",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center"
            },
            name: {
                fontSize: "12.5px",
                fontWeight: "600",
                color: "#141B24"
            },
            amount: {
                fontSize: "13px",
                fontWeight: "600",
                color: "#141B24"
            },
            barTrack: {
                display: "flex",
                alignItems: "center",
                gap: "3.5px",
                margin: "12px 0 11px 0"
            },
            barClosed: {
                flex: 1,
                height: "30px",
                borderRadius: "4px",
                background: "linear-gradient(180deg, #627FF0 0%, #4864DC 100%)",
                boxShadow: "0 2px 6px rgba(72, 100, 220, 0.25)"
            },
            barProjected: {
                flex: 1,
                height: "30px",
                borderRadius: "4px",
                backgroundColor: "rgba(255, 255, 255, 0.58)"
            },
            footerText: {
                fontSize: "10px",
                color: "#4B5868",
                fontWeight: "500"
            }
        };

        return styles[part] || {};
    }

    // =========================================================================
    // 8. CLEAN RENDER HELPERS (using your style methods + Bootstrap flex utils)
    // =========================================================================
    renderHeader() {
        return (
            <div className="d-flex justify-content-center">
                <nav style={this.headerDesign("nav")}>
                    <a href="#home" style={this.headerDesign("link")}>Home</a>
                    <span style={this.headerDesign("dot")} />
                    <a href="#features" style={this.headerDesign("link")}>Features</a>

                    {/* Centered white rounded house emblem */}
                    <span style={this.headerDesign("logoBadge")}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path
                                d="M4 10.5L12 4L20 10.5V19.5C20 20.05 19.55 20.5 19 20.5H14.5V14.5H9.5V20.5H5C4.45 20.5 4 20.05 4 19.5V10.5Z"
                                stroke="#4F63D8"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>

                    <a href="#about" style={this.headerDesign("link")}>About</a>
                    <span style={this.headerDesign("dot")} />
                    <a href="#contact" style={this.headerDesign("link")}>Contact</a>
                </nav>
            </div>
        );
    }

    renderOccupancyCard() {
        // SVG donut math: radius = 46, circumference = 2 * PI * 46 = 289.03
        const C = 289.03;
        const rentedLen = C * 0.60;      // ~62% pink arc (leaving crisp gaps)
        const maintLen = C * 0.23;       // ~25% green arc
        const vacantLen = C * 0.115;     // ~13% hatched gray arc

        const legendItems = [
            { label: "Rented", value: "62%", dotColor: "#FF6B9E" },
            { label: "Maintenance", value: "25%", dotColor: "#3CD476" },
            { label: "Vacant", value: "13%", dotColor: "#94A3B8" }
        ];

        return (
            <div style={this.cardDesign("card")}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <span style={this.cardDesign("header")}>Occupancy Rate</span>
                    <span style={{ color: "#64748B", fontSize: "12px", letterSpacing: "1px" }}>•••</span>
                </div>

                <div className="d-flex align-items-center justify-content-between gap-3">
                    {/* Donut Chart with 3 percentage callout pills */}
                    <div style={{ position: "relative", width: "126px", height: "126px", flexShrink: 0 }}>
                        <svg width="126" height="126" viewBox="0 0 126 126">
                            <defs>
                                <pattern id="vacantHatch" width="5" height="5" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                                    <rect width="5" height="5" fill="#E2E8F0" />
                                    <line x1="0" y1="0" x2="0" y2="5" stroke="#94A3B8" strokeWidth="1.6" />
                                </pattern>
                            </defs>

                            {/* 62% Rented — Pink */}
                            <circle
                                cx="63" cy="63" r="46"
                                fill="none" stroke="#FF6B9E" strokeWidth="18"
                                strokeDasharray={`${rentedLen} ${C}`}
                                strokeDashoffset={0}
                                transform="rotate(-88 63 63)"
                            />
                            {/* 25% Maintenance — Green */}
                            <circle
                                cx="63" cy="63" r="46"
                                fill="none" stroke="#3CD476" strokeWidth="18"
                                strokeDasharray={`${maintLen} ${C}`}
                                strokeDashoffset={-(rentedLen + 5)}
                                transform="rotate(-88 63 63)"
                            />
                            {/* 13% Vacant — Diagonal Hatch */}
                            <circle
                                cx="63" cy="63" r="46"
                                fill="none" stroke="url(#vacantHatch)" strokeWidth="18"
                                strokeDasharray={`${vacantLen} ${C}`}
                                strokeDashoffset={-(rentedLen + maintLen + 10)}
                                transform="rotate(-88 63 63)"
                            />
                        </svg>

                        {/* Center total */}
                        <div className="position-absolute top-50 start-50 translate-middle text-center">
                            <div style={{ fontSize: "24px", fontWeight: "700", color: "#141B24", lineHeight: "1.05" }}>
                                74
                            </div>
                            <div style={{ fontSize: "9px", color: "#64748B", marginTop: "2px" }}>
                                Houses
                            </div>
                        </div>

                        {/* Floating mini % pills */}
                        <span style={{ ...this.cardDesign("calloutBadge"), top: "4px", left: "26px" }}>13%</span>
                        <span style={{ ...this.cardDesign("calloutBadge"), top: "30px", right: "-8px" }}>62%</span>
                        <span style={{ ...this.cardDesign("calloutBadge"), bottom: "34px", left: "-8px" }}>25%</span>
                    </div>

                    {/* Right Legend */}
                    <div className="d-flex flex-column gap-2">
                        {legendItems.map((item) => (
                            <div key={item.label}>
                                <div className="d-flex align-items-center gap-1" style={this.cardDesign("legendLabel")}>
                                    <span
                                        style={{
                                            width: "8px",
                                            height: "8px",
                                            borderRadius: "50%",
                                            backgroundColor: item.dotColor,
                                            display: "inline-block"
                                        }}
                                    />
                                    <span>{item.label}</span>
                                </div>
                                <div style={this.cardDesign("legendValue")}>{item.value}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    renderWalkerCard() {
        const totalBars = 26;
        const closedBars = 14;

        return (
            <div style={this.secondCardDesing("card")}>
                {/* Top Row: Avatar + Name + Dollar Value */}
                <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                        <span style={this.secondCardDesing("avatar")}>BW</span>
                        <span style={this.secondCardDesing("name")}>Bruce Walker</span>
                    </div>
                    <span style={this.secondCardDesing("amount")}>$242,491</span>
                </div>

                {/* 26 Segmented Vertical Progress Bars */}
                <div style={this.secondCardDesing("barTrack")}>
                    {Array.from({ length: totalBars }).map((_, index) => (
                        <div
                            key={index}
                            style={
                                index < closedBars
                                    ? this.secondCardDesing("barClosed")
                                    : this.secondCardDesing("barProjected")
                            }
                        />
                    ))}
                </div>

                {/* Bottom Legend + Property Counters */}
                <div className="d-flex justify-content-between align-items-center" style={this.secondCardDesing("footerText")}>
                    <div className="d-flex align-items-center gap-3">
                        <span className="d-inline-flex align-items-center gap-1">
                            <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#4D6AE0", display: "inline-block" }} />
                            Closed
                        </span>
                        <span className="d-inline-flex align-items-center gap-1">
                            <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.85)", border: "1px solid #CBD5E1", display: "inline-block" }} />
                            Projected
                        </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <span className="d-inline-flex align-items-center gap-1">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#4B5868" strokeWidth="2">
                                <path d="M12 21s-7-4.5-9.5-8.5C.5 9 2.5 5 6.5 5c2.1 0 3.7 1.2 4.5 2.5C11.8 6.2 13.4 5 15.5 5c4 0 6 4 4 7.5C17 16.5 12 21 12 21z" />
                            </svg>
                            7
                        </span>
                        <span className="d-inline-flex align-items-center gap-1">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#4B5868" strokeWidth="2">
                                <rect x="3" y="7" width="18" height="13" rx="2" />
                                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                            15
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================================
    // 9. MAIN RENDER
    // =========================================================================
    render() {
        const { isStacked } = this.getlayout();

        return (
            <section style={this.BackGroundesing()}>
                {/* Top floating frosted-glass navbar */}
                {this.renderHeader()}

                {/* Centered Hero Title + CTA Pill Button */}
                <div style={this.contentDesign("wrapper")}>
                    <h1 style={this.contentDesign("title")}>
                        Discover high-growth
                        <br />
                        property{" "}
                        <span style={this.contentDesign("italicWord")}>investments</span>
                    </h1>

                    <button type="button" style={this.buttonDesign()}>
                        Start investing now
                    </button>
                </div>

                {/* Floating Glass Cards (absolute on desktop, cleanly stacked on phone/tablet) */}
                {isStacked ? (
                    <div className="d-flex flex-column align-items-center gap-3 mt-4" style={{ position: "relative", zIndex: 4 }}>
                        {this.renderOccupancyCard()}
                        {this.renderWalkerCard()}
                    </div>
                ) : (
                    <>
                        {this.renderOccupancyCard()}
                        {this.renderWalkerCard()}
                    </>
                )}

                {/* Bottom misty white fade */}
                <div {...this.ButtonBackGroundDesing()} />
            </section>
        );
    }
}

export default LandingPage2;
