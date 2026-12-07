import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../Services/api";
import "./Auth.css";

function Register(){
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        name:"",
        email:"",
        password:"",
    })
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [slow, setSlow] = useState(false)

    // Show a "waking up" message if the request takes longer than 3 seconds
    useEffect(() => {
        if(!loading){
            setSlow(false)
            return
        }
        const timer = setTimeout(() => setSlow(true), 3000)
        return () => clearTimeout(timer)
    },[loading])

    const handleChange = (e) => {
        setFormData({
            ...formData, [e.target.name]:e.target.value,
        })
    }

    const handleSubmit = async(e) => {
        e.preventDefault();
        setError("")
        setLoading(true)

        try{
            const response = await API.post(
                "/auth/register",
                formData
            )

            localStorage.setItem("token", response.data.token)

            localStorage.setItem(
                "user",
                JSON.stringify(response.data)
            )

            navigate("/chat")
        }catch(err){
            console.log(err);
            console.log(err.response?.data);

            setError(err.response?.data?.message || "Registration failed. Please try again.")
        }finally{
            setLoading(false)
        }
    }

    return(
        <div className="auth-page">

            <div className="auth-brand">
                <h2>Say hello<br/>to better chats.</h2>
                <p>Create an account in seconds and start talking to anyone, anywhere.</p>

                <div className="auth-bubbles">
                    <div className="auth-bubble them">Just joined, what did I miss?</div>
                    <div className="auth-bubble me">Welcome aboard! 👋</div>
                </div>
            </div>

            <div className="auth-form-side">
                <div className="auth-card">
                    <h1>Create your account</h1>
                    <p className="auth-subtitle">It only takes a minute to get started</p>

                    <form onSubmit={handleSubmit}>
                        {error && <p className="auth-error">{error}</p>}

                        <div className="auth-field">
                            <label htmlFor="name">Name</label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                placeholder="Your name"
                                autoComplete="name"
                                value={formData.name}
                                onChange={handleChange}
                                disabled={loading}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                value={formData.email}
                                onChange={handleChange}
                                disabled={loading}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                autoComplete="new-password"
                                value={formData.password}
                                onChange={handleChange}
                                disabled={loading}
                                required
                            />
                        </div>

                        <button type="submit" className="auth-button" disabled={loading}>
                            {loading && <span className="auth-spinner"></span>}
                            {loading ? "Creating account..." : "Register"}
                        </button>

                        {slow && (
                            <p className="auth-slow">
                                Waking up the server, this can take a few seconds...
                            </p>
                        )}
                    </form>

                    <p className="auth-switch">
                        Already have an account? <Link to="/">Login</Link>
                    </p>
                </div>
            </div>

        </div>
    )
}

export default Register;