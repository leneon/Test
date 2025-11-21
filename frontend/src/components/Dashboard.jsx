import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  Alert
} from "@mui/material";
import {
  Search as SearchIcon,
  AccountCircle,
  Logout,
  Phone,
  LocationOn,
  Star,
  Language,
  MoreVert
} from "@mui/icons-material";

function Dashboard() {
  const navigate = useNavigate();
  const userData = JSON.parse(sessionStorage.getItem("userData"));
  const username = userData?.username;

  const [businesses, setBusinesses] = useState([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    const loggedIn = sessionStorage.getItem("loggedIn");
    if (!loggedIn) {
      navigate("/login");
    } else {
      fetchLatestBusinesses();
    }
  }, [navigate]);

  const fetchLatestBusinesses = async () => {
    setLoading(true);
    setError("");
    
    try {
      const response = await axios.get("http://localhost/backend/api/get-businesses.php", {
        params: { limit: 10 }
      });
      console.log('Réponse API:', response.data);

      if (response.data.success && response.data.data && Array.isArray(response.data.data.businesses)) {
        setBusinesses(response.data.data.businesses);
        setFilteredBusinesses(response.data.data.businesses);
      } else {
        setError(response.data.message || "Erreur lors du chargement des données");
      }
    } catch (err) {
      setError("Erreur de connexion à l'API");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    const value = event.target.value.toLowerCase();
    setSearchTerm(value);

    const filtered = businesses.filter(
      (business) =>
        business.name.toLowerCase().includes(value) ||
        business.address?.toLowerCase().includes(value) ||
        business.phone?.toLowerCase().includes(value)
    );
    setFilteredBusinesses(filtered);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5" }}>
      {/* Header */}
      <Box
        sx={{
          bgcolor: "white",
          borderBottom: "1px solid #e0e0e0",
          py: 2,
          position: "sticky",
          top: 0,
          zIndex: 1000,
          boxShadow: 1
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            {/* Logo / Titre */}
            <Typography variant="h5" fontWeight="600" color="primary">
              RYM Business Dashboard
            </Typography>

            {/* Barre de recherche */}
            <TextField
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Rechercher une entreprise..."
              variant="outlined"
              size="small"
              sx={{
                width: { xs: "200px", md: "400px" },
                bgcolor: "#f8f9fa",
                "& .MuiOutlinedInput-root": {
                  "& fieldset": { border: "none" }
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#666" }} />
                  </InputAdornment>
                )
              }}
            />

            {/* User Menu */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
                  {username?.charAt(0).toUpperCase()}
                </Avatar>
                <Typography
                  variant="body1"
                  fontWeight="500"
                  sx={{ display: { xs: "none", md: "block" } }}
                >
                  {username}
                </Typography>
              </Box>

              <IconButton onClick={handleMenuOpen}>
                <MoreVert />
              </IconButton>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                <MenuItem onClick={handleMenuClose}>
                  <AccountCircle sx={{ mr: 1 }} /> Profil
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <Logout sx={{ mr: 1 }} /> Déconnexion
                </MenuItem>
              </Menu>

              <Button
                variant="contained"
                startIcon={<Logout />}
                onClick={handleLogout}
                sx={{ display: { xs: "none", md: "flex" } }}
              >
                Déconnexion
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Content */}
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Titre de la section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight="600" gutterBottom>
            Bienvenue, {username}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Voici les 10 derniers enregistrements d'entreprises
          </Typography>
        </Box>

        {/* Message d'erreur */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Loading */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          /* Tableau des entreprises */
          <TableContainer component={Paper} elevation={2}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f8f9fa" }}>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight="600">
                      Entreprise
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight="600">
                      Adresse
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight="600">
                      Contact
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="subtitle2" fontWeight="600">
                      Note
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight="600">
                      Site Web
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBusinesses.length > 0 ? (
                  filteredBusinesses.map((business, index) => (
                    <TableRow
                      key={index}
                      sx={{
                        "&:hover": { bgcolor: "#f8f9fa" },
                        transition: "background-color 0.2s"
                      }}
                    >
                      {/* Nom et image */}
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                          {business.image ? (
                            <Avatar
                              src={business.image}
                              alt={business.name}
                              variant="rounded"
                              sx={{ width: 50, height: 50 }}
                            />
                          ) : (
                            <Avatar variant="rounded" sx={{ width: 50, height: 50 }}>
                              {business.name.charAt(0)}
                            </Avatar>
                          )}
                          <Box>
                            <Typography variant="body1" fontWeight="500">
                              {business.name}
                            </Typography>
                            {business.category && (
                              <Chip
                                label={business.category}
                                size="small"
                                sx={{ mt: 0.5, fontSize: "0.7rem" }}
                              />
                            )}
                          </Box>
                        </Box>
                      </TableCell>

                      {/* Adresse */}
                      <TableCell>
                        {business.address ? (
                          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.5 }}>
                            <LocationOn sx={{ fontSize: 18, color: "#666", mt: 0.2 }} />
                            <Typography variant="body2" color="text.secondary">
                              {business.address}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.disabled">
                            Non renseigné
                          </Typography>
                        )}
                      </TableCell>

                      {/* Contact */}
                      <TableCell>
                        {business.phone ? (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <Phone sx={{ fontSize: 18, color: "#666" }} />
                            <Typography
                              variant="body2"
                              component="a"
                              href={`tel:${business.phone}`}
                              sx={{
                                textDecoration: "none",
                                color: "text.secondary",
                                "&:hover": { color: "primary.main" }
                              }}
                            >
                              {business.phone}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.disabled">
                            Non renseigné
                          </Typography>
                        )}
                      </TableCell>

                      {/* Note */}
                      <TableCell align="center">
                        {business.rating > 0 ? (
                          <Chip
                            icon={<Star sx={{ fontSize: 16, color: "#ffc107 !important" }} />}
                            label={business.rating}
                            size="small"
                            sx={{
                              bgcolor: "#fff3e0",
                              fontWeight: 600
                            }}
                          />
                        ) : (
                          <Typography variant="body2" color="text.disabled">
                            N/A
                          </Typography>
                        )}
                      </TableCell>

                      {/* Site Web */}
                      <TableCell>
                        {business.website ? (
                          <IconButton
                            component="a"
                            href={business.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            sx={{ color: "primary.main" }}
                          >
                            <Language />
                          </IconButton>
                        ) : (
                          <Typography variant="body2" color="text.disabled">
                            -
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body1" color="text.secondary">
                        {searchTerm
                          ? "Aucun résultat trouvé"
                          : "Aucune entreprise enregistrée"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>
    </Box>
  );
}

export default Dashboard;