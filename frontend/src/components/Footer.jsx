import { Box, Typography } from "@mui/material";

function Footer() {
  return (
    <Box 
        sx={{ 
          mt: 8, 
          py: 3, 
          bgcolor: 'white',
          borderTop: '1px solid #e0e0e0',
          textAlign: 'center' 
        }}
      >
        <Typography variant="body2" color="text.secondary">
          © 2025 RYM HOLDING SAS - Tous droits réservés
        </Typography>
    </Box>
  );
};

export default Footer;