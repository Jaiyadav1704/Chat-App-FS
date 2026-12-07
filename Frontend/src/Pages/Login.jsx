import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../Services/api";
import "./Auth.css";

function Login() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        email:"",
        password:""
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

    const handleChange = (e) =>{
        setFormData({
            ...formData, 
            [e.target.name]:e.target.value
        })
    }

    const handleSubmit = async(e) => {
        e.preventDefault()
        setError("")
        setLoading(true)

        try{
            const response = await API.post(
                "/auth/login",formData
            )

            localStorage.setItem("token", response.data.token)

            localStorage.setItem("user", 
                JSON.stringify(response.data)
            );

            navigate("/chat")
        }catch(err){
            console.log(err)
            setError(err.response?.data?.message || "Something went wrong. Please try again.")
        }finally{
            setLoading(false)
        }
    }

    return(
        <div className="auth-page">

            <div className="auth-brand">
                <h2>Stay close,<br/>in real time.</h2>
                <p>Chat with your people instantly. Simple, fast and always in sync.</p>

                <div className="auth-bubbles">
                    <div className="auth-bubble them">Hey! Are you free today?</div>
                    <div className="auth-bubble me">Always. What's up?</div>
                    <div className="auth-bubble them">Let's catch up 🎉</div>
                </div>
            </div>

            <div className="auth-form-side">
                <div className="auth-card">
                    <h1>Welcome back</h1>
                    <p className="auth-subtitle">Log in to continue your conversations</p>

                    <form onSubmit={handleSubmit}>
                        {error && <p className="auth-error">{error}</p>}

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
                                placeholder="Your password"
                                autoComplete="current-password"
                                value={formData.password}
                                onChange={handleChange}
                                disabled={loading}
                                required
                            />
                        </div>

                        <button type="submit" className="auth-button" disabled={loading}>
                            {loading && <span className="auth-spinner"></span>}
                            {loading ? "Logging in..." : "Login"}
                        </button>

                        {slow && (
                            <p className="auth-slow">
                                Waking up the server, this can take a few seconds...
                            </p>
                        )}
                    </form>

                    <p className="auth-switch">
                        Don't have an account? <Link to="/register">Register</Link>
                    </p>
                </div>
            </div>

        </div>
    )
}

export default Login;