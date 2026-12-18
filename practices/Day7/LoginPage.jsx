import React, { useState } from "react";

export default function LoginPage() {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [saved, setSaved] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        await fetch("/practices/Day7/Getdata.php", {
            method: "POST",
            body: formData,
        });

        setSaved(true);
        setFirstName("");
        setLastName("");
    }

    return (
        <div className="container py-5" style={{ maxWidth: "420px" }}>
            <form action="/practices/Day7/Getdata.php" method="POST" onSubmit={handleSubmit}>
                <div className="card p-4">
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="First Name"
                        name="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                    />
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Last Name"
                        name="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">
                        Save
                    </button>
                    {saved && <p className="text-success mt-3 mb-0">Saved!</p>}
                </div>
            </form>
        </div>
    );
}
