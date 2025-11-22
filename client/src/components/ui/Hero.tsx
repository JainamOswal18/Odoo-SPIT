import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, TrendingUp, Package } from 'lucide-react';
import './Hero.css';

export const Hero: React.FC = () => {
    return (
        <div className="hero">
            <div className="hero-background">
                <div className="hero-gradient"></div>
                <div className="hero-grid"></div>
            </div>

            <div className="hero-content">
                <div className="hero-badge">
                    <Zap size={16} />
                    <span>For fast-moving engineering teams</span>
                </div>

                <h1 className="hero-title">
                    Manage and simulate
                    <br />
                    <span className="hero-title-gradient">inventory workflows</span>
                </h1>

                <p className="hero-subtitle">
                    We empower developers and technical teams to create, simulate, and
                    manage AI-driven workflows visually
                </p>

                <div className="hero-actions">
                    <Link to="/signup" className="hero-button hero-button-primary">
                        <span>Start building</span>
                        <ArrowRight size={20} />
                    </Link>
                    <Link to="/login" className="hero-button hero-button-secondary">
                        View pricing
                    </Link>
                </div>

                <div className="hero-trust">
                    <div className="hero-stars">
                        <span>★★★★★</span>
                    </div>
                    <p className="hero-trust-text">
                        Innovative AI solution 2025 by <strong>Gartner</strong>
                    </p>
                </div>
            </div>

            <div className="hero-features">
                <div className="hero-feature-card">
                    <div className="hero-feature-icon">
                        <Shield />
                    </div>
                    <h3>Reuse Intelligence</h3>
                    <p>Visually orchestrate autonomous agents without writing boilerplate code</p>
                </div>

                <div className="hero-feature-card">
                    <div className="hero-feature-icon">
                        <TrendingUp />
                    </div>
                    <h3>Prevent Breakdowns</h3>
                    <p>Visually orchestrate autonomous agents without writing boilerplate code</p>
                </div>

                <div className="hero-feature-card">
                    <div className="hero-feature-icon">
                        <Package />
                    </div>
                    <h3>Real-time Tracking</h3>
                    <p>Monitor your inventory across multiple warehouses in real-time</p>
                </div>
            </div>

            <div className="hero-dashboard-preview">
                <div className="hero-dashboard-card">
                    <div className="hero-dashboard-header">
                        <div className="hero-dashboard-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <span className="hero-dashboard-title">Dashboard</span>
                    </div>
                    <div className="hero-dashboard-content">
                        <div className="hero-dashboard-stat">
                            <div className="hero-stat-label">Active agents</div>
                            <div className="hero-stat-value">128</div>
                        </div>
                        <div className="hero-dashboard-stat">
                            <div className="hero-stat-label">Task success rate</div>
                            <div className="hero-stat-value">96.7%</div>
                            <div className="hero-stat-trend">↑ 2.3%</div>
                        </div>
                        <div className="hero-dashboard-stat">
                            <div className="hero-stat-label">Average resolution time</div>
                            <div className="hero-stat-value">12.4s</div>
                            <div className="hero-stat-trend-down">↓ 27%</div>
                        </div>
                        <div className="hero-dashboard-stat">
                            <div className="hero-stat-label">GPT-4o</div>
                            <div className="hero-stat-value">Main model used</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
