import React, { useEffect, useState } from 'react';
import styles from './TermsOfService.module.css';
import { useHistory } from 'react-router-dom';
import { sendMessageToCSharp } from '../../utils/vuplex';
import { Button, Typography } from '@mui/material';

const TermsOfService = props => {
    const history = useHistory();
    const [senderType, setSenderType] = useState();

    function addMessageListener() {
        window.vuplex.addEventListener('message', function (event) {
            let json = event.data;
            sendMessageToCSharp('type', 'JSON received: ' + JSON.parse(json).type);
            setSenderType(JSON.parse(json).type);
        });
    }

    useEffect(() => {
        if (window.vuplex) {
            addMessageListener();
        } else {
            window.addEventListener('vuplexready', addMessageListener);
        }
        return () => {};
    }, []);

    return (
        <div className={styles.Container}>
            {/* <Typography variant="h3">Terms of Service</Typography> */}
            <Typography>Terms of Service ("Terms")</Typography>
            <Typography>Last updated: Nov. 25, 2020</Typography>
            <Typography>
                Please read these Terms of Service ("Terms", "Terms of Service") carefully before
                using the “zinnoSuite” application (the "Service") operated by Zinnotech ("us",
                "we", or “our").
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                zinnoSuite Product Family
            </Typography>
            <Typography>
                The zinnoSuite product family includes the following zinnotech owned and operated
                products, including the web apps and mobile apps that may be associated with each
                product.
            </Typography>
            <ul>
                <li>zinnoHub : user, group, guide and check list management system</li>
                <li>zinnoStudio : ARC(Augmented Reality) create tool</li>
                <li>zinnoViewer : ARC view and presentation tool</li>
                <li>Intellian : check list and job report tool</li>
            </ul>
            <Typography>
                Your access to and use of the Service is conditioned on your acceptance of and
                compliance with these Terms. These Terms apply to all visitors, users and others who
                access or use the Service.
            </Typography>
            <Typography>
                By accessing or using the Service you agree to be bound by these Terms. If you
                disagree with any part of the terms then you may not access the Service.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                1. Contents
            </Typography>
            <Typography>
                You may not post violent, nude, partially nude, discriminatory, unlawful,
                infringing, hateful, pornographic or sexually suggestive photos or other content via
                the Service.
            </Typography>
            <Typography>
                You are responsible for any activity that occurs through your account and you agree
                you will not sell, transfer, license or assign your account, followers, username, or
                any account rights. With the exception of people or businesses that are expressly
                authorized to create accounts on behalf of their employers or clients, zinnoSuite
                prohibits the creation of and you agree that you will not create an account for
                anyone other than yourself. You also represent that all information you provide or
                provided to zinnoSuite upon registration and at all other times will be true,
                accurate, current and complete and you agree to update your information as necessary
                to maintain its truth and accuracy.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                2. Personal Information
            </Typography>
            <Typography>
                You agree that you will not solicit, collect or use the login credentials of other
                zinnoSuite users.
            </Typography>
            <Typography>
                You are responsible for keeping your password secret and secure.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                3. Users
            </Typography>
            <Typography>
                You must not defame, stalk, bully, abuse, harass, threaten, impersonate or
                intimidate people or entities and you must not post private or confidential
                information via the Service, including, without limitation, your or any other
                person's credit card information, social security or alternate national identity
                numbers, non-public phone numbers or non-public email addresses.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                4. Use of service
            </Typography>
            <Typography>
                You may not use the Service for any illegal or unauthorized purpose. You agree to
                comply with all laws, rules and regulations (for example, federal, state, local and
                provincial) applicable to your use of the Service and your Content (defined below),
                including but not limited to, copyright laws.
            </Typography>
            <Typography>
                You are solely responsible for your conduct and any data, text, files, information,
                usernames, images, graphics, photos, profiles, audio and video clips, sounds,
                musical works, works of authorship, applications, links and other content or
                materials (collectively, "Content") that you submit, post or display on or via the
                Service.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                5.System protection
            </Typography>
            <Typography>
                You must not change, modify, adapt or alter the Service or change, modify or alter
                another website so as to falsely imply that it is associated with the Service or
                zinnoSuite.
            </Typography>
            <Typography>
                You must not create or submit unwanted email, comments, likes or other forms of
                commercial or harassing communications (a/k/a "spam") to any zinnoSuite users.
            </Typography>
            <Typography>
                You must not use domain names or web URLs in your username without prior written
                consent from zinnoSuite.
            </Typography>
            <Typography>
                You must not interfere or disrupt the Service or servers or networks connected to
                the Service, including by transmitting any worms, viruses, spyware, malware or any
                other code of a destructive or disruptive nature. You may not inject content or code
                or otherwise alter or interfere with the way any zinnoSuite page is rendered or
                displayed in a user's browser or device.
            </Typography>
            <Typography>
                You must not create accounts with the Service through unauthorized means, including
                but not limited to, by using an automated device, script, bot, spider, crawler or
                scraper.
            </Typography>
            <Typography>
                You must not attempt to restrict another user from using or enjoying the Service and
                you must not encourage or facilitate violations of these Terms of Use or any other
                zinnoSuite terms.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                6. Accounts
            </Typography>
            <Typography>
                When you create an account with us, you must provide us information that is
                accurate, complete, and current at all times. Failure to do so constitutes a breach
                of the Terms, which may result in immediate termination of your account on our
                Service. You are responsible for safeguarding the password that you use to access
                the Service and for any activities or actions under your password, whether your
                password is with our Service or a third-party service.
            </Typography>
            <Typography>
                You agree not to disclose your password to any third party. You must notify us
                immediately upon becoming aware of any breach of security or unauthorized use of
                your account.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                7. Copyrights
            </Typography>
            <Typography>
                zinnoSuite does not claim ownership of any Content that you post on or through the
                Service. Instead, you hereby grant to zinnoSuite a non-exclusive, fully paid and
                royalty-free, transferable, sub-licensable, worldwide license to use the Content
                that you post on or through the Service, subject to the Service's Privacy Policy.
                You can choose who can view your Content and activities, including your photos, as
                described in the Privacy Policy.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                8. Termination
            </Typography>
            <Typography>
                We may terminate or suspend access to our Service immediately, without prior notice
                or liability, for any reason whatsoever, including without limitation if you breach
                the Terms. All provisions of the Terms which by their nature should survive
                termination shall survive termination, including, without limitation, ownership
                provisions, warranty disclaimers, indemnity and limitations of liability.
            </Typography>
            <Typography>
                We may terminate or suspend your account immediately, without prior notice or
                liability, for any reason whatsoever, including without limitation if you breach the
                Terms. Upon termination, your right to use the Service will immediately cease. If
                you wish to terminate your account, you may simply discontinue using the Service.
                All provisions of the Terms which by their nature should survive termination shall
                survive termination, including, without limitation, ownership provisions, warranty
                disclaimers, indemnity and limitations of liability.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                9. Billing, renewals, and payment
            </Typography>
            <Typography>
                <Typography style={{ fontWeight: 600 }}>9.1. Monthly and Annual Plans.</Typography>{' '}
                Except for No-Charge Products, all Cloud Products are offered either on a monthly
                subscription basis or an annual subscription basis.
            </Typography>
            <Typography>
                <Typography style={{ fontWeight: 600 }}>9.2 Renewals.</Typography> Except as
                otherwise specified in your Order, unless either party cancels your subscription
                prior to expiration of the current Subscription Term, your subscription will
                automatically renew for another Subscription Term of a period equal to your initial
                Subscription Term. You will provide any notice of non-renewal through the means we
                designate, which may include account settings in the Cloud Products or contacting
                our support team. Cancelling your subscription means that you will not be charged
                for the next billing cycle, but you will not receive any refunds or credits for
                amounts that have already been charged. All renewals are subject to the applicable
                Cloud Product continuing to be offered and will be charged at the then-current
                rates.
            </Typography>
            <Typography>
                <Typography style={{ fontWeight: 600 }}>9.3 Adding Users.</Typography> You may add
                users, increase storage limits, or otherwise increase your use of Cloud Products by
                placing a new Order or modifying an existing Order. Unless otherwise specified in
                the applicable Order, we will charge you for any increased use at our then-current
                rates, prorated for the remainder of the then-current Subscription Term.
            </Typography>
            <Typography>
                <Typography style={{ fontWeight: 600 }}>9.4 Payment.</Typography> You will pay all
                fees in accordance with each Order, by the due dates and in the currency specified
                in the Order. If a PO number is required in order for an invoice to be paid, then
                you must provide such PO number to zinnotech by emailing the PO number to
                admin@zinnotech.com. all amounts are non-refundable, non-cancelable and
                non-creditable. You agree that we may bill your credit card or other payment method
                for renewals, additional users, overages to set limits or scopes of use, expenses,
                and unpaid fees, as applicable.
            </Typography>
            <Typography>
                <Typography style={{ fontWeight: 600 }}>9.5 Delivery.</Typography> We will deliver
                the login instructions for Cloud Products to your account or through other
                reasonable means no later than when we have received payment of the applicable fees.
                You are responsible for accessing your account to determine that we have received
                payment and that your Order has been processed. All deliveries under these Terms
                will be electronic.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                10. Our return policy
            </Typography>
            <Typography>
                As part of our commitment to customer satisfaction and without limiting the
                Performance Warranty, you may terminate your initial Order of a Cloud Product under
                these Terms, for no reason or any reason, by providing notice of termination to us
                no later than thirty (30) days after the Order date for such Cloud Product. This
                termination and refund right applies only to your initial Order of the Cloud Product
                and only if you exercise your termination right within the period specified above,
                and does not apply to Additional Services. You understand that we may change this
                practice in the future in accordance with Section 12 (Changes to these Terms).
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                11. Taxes not included
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                12. Product specific terms
            </Typography>
            <Typography style={{ fontWeight: 600 }}>12.1 zinnoStudio</Typography>
            <Typography>Resource copyright</Typography>
            <ul>
                <li>
                    When using resources not produced by the person, the copyright should be in
                    accordance with the regulations of the original author.
                </li>
                <li>
                    When creating content using copyrighted resources, the resource cannot be viewed
                    or downloaded by others.
                </li>
                <li>
                    If the content is produced in violation of the copyright rules of the original
                    author, zinnotech is not responsible for this.
                </li>
            </ul>
            <Typography>Contents Privacy Level</Typography>
            <ul>
                <li>
                    Depending on the user rights applied during content creation, users have access
                    rights for general, or for each company, group, and individual.
                </li>
            </ul>
            <Typography style={{ fontWeight: 600 }}>12.2 zinnoView</Typography>
            <Typography>Purpose of presentation</Typography>
            <ul>
                <li>Presentation must only be used to educate remote users</li>
                <li>
                    Presentations must not be used for any illegal purpose, and the responsibility
                    lies with the presentation host.
                </li>
            </ul>
            <Typography>Service of presentation</Typography>
            <ul>
                <li>
                    When using a presentation, service delay may occur depending on the network
                    conditions of participants.
                </li>
            </ul>
            <Typography>Use of camera and microphone</Typography>
            <ul>
                <li>Camera and microphone of the connected device can be used for presentation</li>
            </ul>
            <Typography>Purchase and period of use of paid content</Typography>
            <ul>
                <li>
                    Paid content can only be used on mobile devices on which the application is
                    installed.
                </li>
                <li>
                    When purchase is made for paid content, the period is according to how it is
                    specified at the time of purchase
                </li>
            </ul>
            <Typography>Use of camera and microphone</Typography>
            <ul>
                <li>
                    Camera and microphone of the connected device can be used for creating checklist
                </li>
            </ul>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                13. Governing Law
            </Typography>
            <Typography>
                These Terms shall be governed and construed in accordance with the laws of Texas,
                United States, without regard to its conflict of law provisions. Our failure to
                enforce any right or provision of these Terms will not be considered a waiver of
                those rights. If any provision of these Terms is held to be invalid or unenforceable
                by a court, the remaining provisions of these Terms will remain in effect. These
                Terms constitute the entire agreement between us regarding our Service, and
                supersede and replace any prior agreements we might have between us regarding the
                Service.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                14. Changes
            </Typography>
            <Typography>
                We reserve the right, at our sole discretion, to modify or replace these Terms at
                any time. If a revision is material we will try to provide at least 30 days notice
                prior to any new terms taking effect. What constitutes a material change will be
                determined at our sole discretion. By continuing to access or use our Service after
                those revisions become effective, you agree to be bound by the revised terms. If you
                do not agree to the new terms, please stop using the Service.
            </Typography>
            <Typography>
                Violation of these Terms of Use may, in zinnoSuite's sole discretion, result in
                termination of your zinnoSuite account.
            </Typography>
            <Typography>
                You understand and agree that zinnoSuite cannot and will not be responsible for the
                Content posted on the Service and you use the Service at your own risk. If you
                violate the letter or spirit of these Terms of Use, or otherwise create risk or
                possible legal exposure for zinnoSuite, we can stop providing all or part of the
                Service to you.
            </Typography>
            <Typography variant="h5" style={{ margin: '1rem 0' }}>
                15. Contact Us
            </Typography>
            <Typography>If you have any questions about these Terms, please contact us.</Typography>
            <Typography>admin@zinnotech.com</Typography>
            <Button
                variant="contained"
                onClick={() =>
                    window.vuplex
                        ? senderType === 'login'
                            ? sendMessageToCSharp(senderType, 'closed')
                            : props.closeModal()
                        : props.closeModal()
                }
            >
                OK
            </Button>
        </div>
    );
};
export default TermsOfService;
