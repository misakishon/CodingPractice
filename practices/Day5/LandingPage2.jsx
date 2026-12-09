import React, { Component } from "react";

class LandingPage2 extends Components {

    constructor(layout) {
        super(layout);
        this.state = {
            width: window.innerHeight
        };

        this.handleResize = this.handleResize(this);

    }
    componentDidMount() {
        window.addEventListener("resize", this.handleResize);
    }

    componentWillUnmount() {
        window.removeEventListener("resize", this.handleResize);
    }

    handleResize() {
        this.setState({ width: window.innerWidth });
    }


    getlayout() {
        const { width } = this.state;

        //Phone
        if (width < 576) {
            return {

            };
        }

        //tablet
        if (width < 992) {
            return {

            };
        }
        //this is for desktop or laptop
        return {

        };
    }
    render() {
        return (
            <div className="container
          py-5">
                <h1
                    className="fw-bold">Day 5
                    Landing Page</h1>
            </div>
        );
    }
}