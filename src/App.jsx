import React, { useEffect, useState } from "react";
import { getTranslation } from "./translation.js";
import theme from "../src/theme.js";
import {
    Container,
    Avatar,
    Box,
    Typography,
    List,
    ListItem,
    Link,
    Button,
    TextField,
    useMediaQuery,
    CssBaseline,
} from "@mui/material";
import Dropdown from "./components/Dropdown.jsx";
import CustomToolTip from "./components/CustomToolTip.jsx";
import nicolas from "../src/img/Nicolas.webp";
import webSiteIcon from "../src/img/globe.svg";
import cvIcon from "../src/img/cv.svg";
import githubIcon from "../src/img/github.svg";
import linkedinIcon from "../src/img/linkedin.svg";
import { ThemeProvider } from "@emotion/react";
import LanguageSelect from "./components/LanguageSelect.jsx";

// Endpoint HeroTofu qui reçoit le formulaire de contact
const HEROTOFU_ENDPOINT =
    "https://public.herotofu.com/v1/9afc0bf0-2061-11ee-8025-97a9fb2f29da";

export default function App() {
    // Section: multi langues
    // Français si le navigateur est en français, sinon anglais par défaut
    const [language, setLanguage] = useState(() =>
        navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en"
    );
    const handleChangeLanguage = (selectedLanguage) => {
        setLanguage(selectedLanguage);
    };
    // Met à jour l'attribut lang de la page (accessibilité, SEO)
    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);
    // Pour les traductions avec les fichiers JSON(s)
    const translation = getTranslation(language);
    const isMobileScreen = useMediaQuery(theme.breakpoints.down("sm"));

    // Section: modal de contact
    const [isModalOpen, setIsModalOpen] = useState(false);
    const handleButtonClick = () => {
        setIsModalOpen(true);
    };
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setErrors({});
        setStatus("idle");
    };

    // Section: formulaire de contact
    // "company" est un champ piège invisible : seuls les robots le remplissent
    const emptyForm = { name: "", email: "", text: "", company: "" };
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    // "idle" | "sending" | "success" | "error"
    const [status, setStatus] = useState("idle");

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prevFormData) => ({
            ...prevFormData,
            [name]: value,
        }));
        // Efface l'erreur du champ dès que l'utilisateur le corrige
        setErrors((prevErrors) => ({ ...prevErrors, [name]: undefined }));
    };

    const validate = (values) => {
        const newErrors = {};
        ["name", "email", "text"].forEach((field) => {
            if (!values[field].trim()) {
                newErrors[field] = translation.errorRequired;
            }
        });
        if (
            values.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())
        ) {
            newErrors.email = translation.errorEmail;
        }
        return newErrors;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const newErrors = validate(formData);
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        // Robot détecté : on simule un succès sans rien envoyer
        if (formData.company) {
            setStatus("success");
            setFormData(emptyForm);
            setTimeout(handleCloseModal, 2500);
            return;
        }

        setStatus("sending");
        try {
            const response = await fetch(HEROTOFU_ENDPOINT, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    message: formData.text.trim(),
                }),
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            setStatus("success");
            setFormData(emptyForm);
            // Ferme la modale après un court délai
            setTimeout(handleCloseModal, 2500);
        } catch (error) {
            console.error("Erreur d'envoi du formulaire :", error);
            setStatus("error");
        }
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline>
                <Container
                    component="main"
                    disableGutters={false}
                    maxWidth="sm"
                    sx={{
                        display: "flex",
                        [theme.breakpoints.down("sm")]: {
                            width: "80svw",
                            flexDirection: "column",
                            alignItems: "center",
                        },
                    }}
                >
                    {/* Pour l'affichage de l'icon langue quand on est en mode COLUMN (- de 750px) */}
                    {isMobileScreen && (
                        <LanguageSelect
                            language={language}
                            onChangeLanguage={handleChangeLanguage}
                        />
                    )}
                    <Avatar
                        component="aside"
                        alt="Nicolas"
                        variant="square"
                        src={nicolas}
                        sx={{
                            width: 300,
                            minWidth: 300,
                            height: 300,
                            borderTopLeftRadius: "10px",
                            borderBottomLeftRadius: "10px",
                            [theme.breakpoints.down("sm")]: {
                                width: "fit-content",
                                borderRadius: "0px",
                                borderTopLeftRadius: "10px",
                                borderTopRightRadius: "10px",
                                borderBottomLeftRadius: "0px",
                            },
                        }}
                    />
                    <Box
                        component="section"
                        sx={{
                            width: "100%",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.5rem",
                            padding: "1rem",
                            color: "white",
                            borderTopRightRadius: "10px",
                            borderBottomRightRadius: "10px",
                            backdropFilter: "blur(20px)",
                            backgroundColor: "#ffffff2e",
                            [theme.breakpoints.down("sm")]: {
                                width: "fit-content",
                                padding: "0",
                                borderTopRightRadius: "0",
                                borderBottomLeftRadius: "10px",
                            },
                        }}
                    >
                        {/* Pour l'affichage de l'icon langue quand on est en mode ROW (+ de 750px) */}
                        {!isMobileScreen && (
                            <LanguageSelect
                                language={language}
                                onChangeLanguage={handleChangeLanguage}
                            />
                        )}
                        {/* Condition pour afficher la modal */}
                        {isModalOpen ? (
                            <form onSubmit={handleSubmit} noValidate>
                                {/* Champ piège anti-spam, caché aux humains */}
                                <input
                                    type="text"
                                    name="company"
                                    value={formData.company}
                                    onChange={handleChange}
                                    tabIndex={-1}
                                    autoComplete="off"
                                    aria-hidden="true"
                                    style={{
                                        position: "absolute",
                                        left: "-10000px",
                                        width: 1,
                                        height: 1,
                                        opacity: 0,
                                    }}
                                />
                                <Box
                                    sx={{
                                        display: "flex",
                                        gap: 3,
                                        minWidth: 300,
                                        padding: 1,
                                    }}
                                >
                                    <TextField
                                        name="name"
                                        label={translation.nameLabel}
                                        value={formData.name}
                                        onChange={handleChange}
                                        error={Boolean(errors.name)}
                                        helperText={errors.name}
                                        disabled={status === "sending"}
                                        fullWidth
                                        size={
                                            isMobileScreen ? "small" : "medium"
                                        }
                                        margin="normal"
                                        variant="outlined"
                                    />
                                    <TextField
                                        name="email"
                                        type="email"
                                        label={translation.emailLabel}
                                        value={formData.email}
                                        onChange={handleChange}
                                        error={Boolean(errors.email)}
                                        helperText={errors.email}
                                        disabled={status === "sending"}
                                        fullWidth
                                        size={
                                            isMobileScreen ? "small" : "medium"
                                        }
                                        margin="normal"
                                        variant="outlined"
                                    />
                                </Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        gap: 3,
                                        minWidth: 300,
                                        padding: 1,
                                    }}
                                >
                                    <TextField
                                        name="text"
                                        label={translation.messageLabel}
                                        value={formData.text}
                                        onChange={handleChange}
                                        error={Boolean(errors.text)}
                                        helperText={errors.text}
                                        disabled={status === "sending"}
                                        multiline
                                        rows={2}
                                        fullWidth
                                        color="input"
                                        size={
                                            isMobileScreen ? "small" : "medium"
                                        }
                                        margin="normal"
                                        variant="outlined"
                                    />
                                </Box>
                                {(status === "success" ||
                                    status === "error") && (
                                    <Typography
                                        role="status"
                                        sx={{
                                            textAlign: "center",
                                            fontWeight: "bold",
                                            color:
                                                status === "success"
                                                    ? "rgba(0, 0, 0, 0.7)"
                                                    : "#b00020",
                                        }}
                                    >
                                        {status === "success"
                                            ? translation.sendSuccess
                                            : translation.sendError}
                                    </Typography>
                                )}
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        gap: 3,
                                        minWidth: 300,
                                        padding: 1,
                                    }}
                                >
                                    <Button
                                        variant="text"
                                        sx={{
                                            color: "rgba(0, 0, 0, 0.7)",
                                            textTransform: "none",
                                            fontSize: "1rem",
                                            letterSpacing: "1px",
                                            ":hover": {
                                                backgroundColor:
                                                    "rgba(0, 0, 0, 0.1)",
                                            },
                                        }}
                                        onClick={handleCloseModal}
                                    >
                                        {translation.cancel}
                                    </Button>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            backgroundColor:
                                                "rgba(0, 0, 0, 0.7)",
                                            color: "white",
                                            textTransform: "none",
                                            fontSize: "1rem",
                                            letterSpacing: "1px",
                                            ":hover": {
                                                backgroundColor:
                                                    "rgba(0, 0, 0, 0.5)",
                                            },
                                        }}
                                        type="submit"
                                        disabled={status === "sending"}
                                    >
                                        {status === "sending"
                                            ? translation.sending
                                            : translation.send}
                                    </Button>
                                </Box>
                            </form>
                        ) : (
                            <>
                                <Box
                                    sx={{
                                        height: "100%",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        justifyContent: "space-evenly",
                                        gap: "0.5rem",
                                        color: "rgba(0, 0, 0, 0.7)",
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontSize: "2rem",
                                            letterSpacing: "2px",
                                            fontWeight: "bold",
                                            fontFamily:
                                                theme.typography
                                                    .fontFamilyPoiretOne,
                                        }}
                                    >
                                        {translation.name}
                                    </Typography>
                                    <Typography
                                        sx={{
                                            letterSpacing: "1px",
                                            fontWeight: "bold",
                                            fontFamily:
                                                theme.typography
                                                    .fontFamilyPoiretOne,
                                        }}
                                    >
                                        {translation.job}
                                    </Typography>
                                    <Typography
                                        sx={{
                                            letterSpacing: "1px",
                                            fontWeight: "bold",
                                            fontFamily:
                                                theme.typography
                                                    .fontFamilyPoiretOne,
                                        }}
                                    >
                                        {translation.city}
                                    </Typography>
                                </Box>
                                <Button
                                    variant="contained"
                                    sx={{
                                        backgroundColor: "rgba(0, 0, 0, 0.4)",
                                        color: "white",
                                        textTransform: "none",
                                        fontSize: "1rem",
                                        letterSpacing: "1px",
                                        borderRadius: 5,
                                        padding: "10px 42px",
                                        ":hover": {
                                            backgroundColor:
                                                "rgba(0, 0, 0, 0.6)",
                                        },
                                    }}
                                    onClick={handleButtonClick}
                                >
                                    {translation.contact}
                                </Button>

                                <List sx={{ width: "100%", display: "flex" }}>
                                    <ListItem
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <Dropdown />
                                    </ListItem>
                                    <ListItem
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <CustomToolTip
                                            disableFocusListener
                                            title={translation.website}
                                        >
                                            <Link
                                                href="https://nicolasgodineau.com/"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Avatar
                                                    sx={{
                                                        width: 28,
                                                        height: 28,
                                                        cursor: "pointer",
                                                    }}
                                                    src={webSiteIcon}
                                                />
                                            </Link>
                                        </CustomToolTip>
                                    </ListItem>
                                    <ListItem
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <CustomToolTip
                                            disableFocusListener
                                            title={translation.cv}
                                        >
                                            <Link
                                                href="https://cv.nicolasgodineau.com"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Avatar
                                                    sx={{
                                                        width: 28,
                                                        height: 28,
                                                        cursor: "pointer",
                                                    }}
                                                    src={cvIcon}
                                                />
                                            </Link>
                                        </CustomToolTip>
                                    </ListItem>
                                    <ListItem
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <CustomToolTip
                                            disableFocusListener
                                            title="Github"
                                        >
                                            <Link
                                                href="https://github.com/nicolasgodineau"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Avatar
                                                    sx={{
                                                        width: 28,
                                                        height: 28,
                                                        cursor: "pointer",
                                                    }}
                                                    src={githubIcon}
                                                />
                                            </Link>
                                        </CustomToolTip>
                                    </ListItem>
                                    <ListItem
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <CustomToolTip
                                            disableFocusListener
                                            title="LinkedIn"
                                        >
                                            <Link
                                                href="https://www.linkedin.com/in/nicolasgodineau/"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Avatar
                                                    sx={{
                                                        width: 28,
                                                        height: 28,
                                                        cursor: "pointer",
                                                    }}
                                                    src={linkedinIcon}
                                                />
                                            </Link>
                                        </CustomToolTip>
                                    </ListItem>
                                </List>
                            </>
                        )}
                    </Box>
                </Container>
            </CssBaseline>
        </ThemeProvider>
    );
}
