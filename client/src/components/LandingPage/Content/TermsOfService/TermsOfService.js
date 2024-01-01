import React, { useEffect } from 'react';
import styles from './TermsOfService.module.css';
import { Button, Typography } from '@mui/material';

const TermsOfService = props => {
    useEffect(() => {
        return () => {};
    }, []);

    return (
        <div className={styles.Container}>
            <h3>zinnoSPACE Terms of Service</h3>

            <p>
                <strong>Last updated: Dec. 19, 2023</strong>
            </p>

            <p>
                Please read these Terms of Service ("Terms") carefully before using the “zinnoSPACE”
                application ("Service") operated by zinnotech ("zinnotech," "us," "we," or "our").
            </p>

            <h4>1. zinnoSPACE Product Family</h4>

            <p>
                The zinnoSPACE product family includes the following zinnotech-owned and operated
                products, including the web apps and mobile apps that may be associated with each
                product:
            </p>

            <ul>
                <li>
                    <strong>zinnoSPACE</strong>: User, group, content, and space management system
                </li>
                <li>
                    <strong>Digital Expert</strong>: General AI-based collaboration tool
                </li>
            </ul>

            <p>
                Your access to and use of the Service is governed by your acceptance of and
                compliance with these Terms. These Terms apply to all visitors, users, and others
                who access or use the Service. By accessing or using the Service, you agree to be
                bound by these Terms. If you disagree with any part of the terms, then you may not
                access the Service.
            </p>

            <h4>2. Contents</h4>

            <p>You may not use our Products to do or share anything:</p>

            <ul>
                <li>Violent</li>
                <li>Nude</li>
                <li>Partially nude</li>
                <li>Discriminatory</li>
                <li>Unlawful</li>
                <li>Infringing</li>
                <li>Hateful</li>
                <li>Pornographic or sexually explicit</li>
            </ul>

            <p>
                You are responsible for any activity that occurs through your account. You agree not
                to sell, transfer, license, or assign your account, followers, username, or any
                account rights. With the exception of individuals or businesses expressly authorized
                to create accounts on behalf of their employers or clients, zinnoSPACE prohibits the
                creation of accounts on someone else's behalf.
            </p>

            <h4>3. Personal Information</h4>

            <p>
                You agree not to solicit, collect, or use the login credentials of other zinnoSPACE
                users. Keep your password secret and secure.
            </p>

            <h4>4. Users</h4>

            <p>
                You must not defame, stalk, bully, abuse, harass, threaten, impersonate, or
                intimidate people or entities. Do not post private or confidential information via
                the Service.
            </p>

            <h4>5. Use of Service</h4>

            <p>
                You may not use the Service for any illegal or unauthorized purpose. Comply with all
                applicable laws, rules, and regulations. You are solely responsible for your conduct
                and any content you submit, post, or display via the Service.
            </p>

            <p>
                Ensure you are at least 18 years old to form legal bindings or obtain parental
                permission.
            </p>

            <h4>6. System Protection</h4>

            <ul>
                <li>Do not change, modify, adapt, or alter the Service.</li>
                <li>Do not create or submit spam.</li>
                <li>Do not interfere or disrupt the Service.</li>
            </ul>

            <h4>7. Accounts</h4>

            <p>
                When creating an account, provide accurate information. Safeguard your password, and
                notify us of any security breaches or unauthorized use.
            </p>

            <h4>8. Copyrights</h4>

            <p>
                zinnoSPACE does not claim ownership of any content you post on or through the
                Service. You grant zinnoSPACE a non-exclusive license to use posted content.
            </p>

            <h4>9. Termination</h4>

            <p>
                We may terminate or suspend access to our Service for any reason. Your right to use
                the Service will cease upon termination.
            </p>

            <h4>10. Billing, Renewals, and Payment</h4>

            <ul>
                <li>
                    Monthly and Annual Plans: All Cloud Products are offered on a subscription
                    basis.
                </li>
                <li>
                    Usage based Billings: Some features like storage and streaming may apply
                    additional fees.
                </li>
                <li>Renewals: Subscriptions will automatically renew unless canceled.</li>
                <li>Adding Users: You may increase usage by modifying your Order.</li>
                <li>Payment: Pay fees by the specified due dates.</li>
            </ul>

            <h4>11. Our Return Policy</h4>

            <p>You may terminate your initial Cloud Product Order within 30 days for a refund.</p>

            <h4>12. Product Specific Terms</h4>

            <p>
                <strong>12.1. zinnoSPACE</strong>
            </p>

            <ul>
                <li>
                    <strong>Resource Copyright</strong>: Adhere to the regulations of the original
                    author.
                </li>
                <li>
                    <strong>Contents Privacy Level</strong>: User rights determine access levels.
                </li>
                <li>
                    <strong>Use of Camera and Microphone</strong>: Specify conditions for usage.
                </li>
                <li>
                    <strong>Collection of User Activity</strong>: Log user activities for product
                    utilization.
                </li>
            </ul>

            <p>
                <strong>12.2. Digital Expert</strong>
            </p>

            <ul>
                <li>
                    <strong>Purpose</strong>: Usage must not violate the law.
                </li>
                <li>
                    <strong>Service</strong>: Service delay may occur based on network conditions.
                </li>
            </ul>

            <h4>13. Governing Law</h4>

            <p>These Terms are governed by the laws of Texas, United States.</p>

            <h4>14. Changes</h4>

            <p>
                We reserve the right to modify these Terms. Material changes will be notified 30
                days in advance. Your continued use constitutes acceptance.
            </p>

            <p>
                Violation may result in account termination. zinnoSPACE is not responsible for
                posted content; use the Service at your own risk.
            </p>

            <p>
                <strong>Contact Us</strong>
            </p>

            <p>If you have questions, contact us at info@zinnotech.com.</p>

            <Button variant="contained" onClick={() => props.closeModal()}>
                OK
            </Button>
        </div>
    );
};
export default TermsOfService;
