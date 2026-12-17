
import React, { Component } from "react";


export default function LoginPage({ Name, LastName, Email, Button }) {

    return (
        <div className="card">
            <input type="text" placeholder="First Name" />
            <input type="text" placeholder="Last Name" />
        </div>
    );
}