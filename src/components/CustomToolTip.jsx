import React from "react";
import { styled } from "@mui/material";
import Tooltip, { tooltipClasses } from "@mui/material/Tooltip";

// Info bulle partagée (définie hors des composants pour ne pas être recréée à chaque rendu)
const CustomToolTip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        color: "white",
        boxShadow: theme.shadows[1],
        fontSize: 16,
    },
}));

export default CustomToolTip;
