import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Chip,
  CircularProgress,
  Pagination,
  InputAdornment,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton
} from '@mui/material';
import {
  Search as SearchIcon,
  LocationOn,
  Phone,
  Language,
  Star,
  AccountCircle
} from '@mui/icons-material';
import Footer from './Footer';

function Search() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [apiType, setApiType] = useState('yelp');
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [savedCount, setSavedCount] = useState(0);
  const resultsPerPage = 10;

  const handleSearch = async (page = 1) => {
    if (!keyword.trim() || !location.trim()) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    setError('');

    const offset = (page - 1) * resultsPerPage;

    try {
      const response = await axios.get('http://localhost/backend/api/search.php', {
        params: {
          keyword: keyword,
          location: location,
          limit: resultsPerPage,
          offset: offset,
          api: apiType
        }
      });

      if (response.data.success) {
        setBusinesses(response.data.data.businesses);
        setTotal(response.data.data.total);
        setCurrentPage(page);
        setSavedCount(response.data.data.saved);
        setError('');
      } else {
        setError(response.data.message || 'Une erreur est survenue');
        setBusinesses([]);
      }
    } catch (err) {
      setError('Erreur de connexion à l\'API');
      setBusinesses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSearch(1);
  };

  const handlePageChange = (event, page) => {
    handleSearch(page);
  };

  const totalPages = Math.ceil(total / resultsPerPage);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f0f4f8' }}>
      {/* Header */}
     <Box
  sx={{
    bgcolor: "white",
    borderBottom: "1px solid #e0e0e0",
    py: 3,
    mb: 4,
  }}
>
  <Container maxWidth="lg">
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Section gauche : titre */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <SearchIcon sx={{ fontSize: 32, color: "#1976d2" }} />
        <Box>
          <Typography variant="h5" component="h1" fontWeight="600">
            Recherche d'Entreprises Locales
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Trouvez les meilleures entreprises à {location || "Paris"}
          </Typography>
        </Box>
      </Box>

      {/* Section droite : icône login */}
      <IconButton
        sx={{ color: "#1976d2" }}
        // eslint-disable-next-line no-undef
        onClick={() => navigate("/login")}
      >
        <AccountCircle sx={{ fontSize: 36 }} />
      </IconButton>
    </Box>
  </Container>
</Box>


      <Container maxWidth="lg">
        {/* Formulaire de recherche */}
        <Paper elevation={0} sx={{ p: 4, mb: 4, borderRadius: 2 }}>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Mot-clé"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="restaurant, coiffeur..."
                  variant="outlined"
                  size="medium"
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#666' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Localisation"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Paris, Lyon..."
                  variant="outlined"
                  size="medium"
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOn sx={{ color: '#666' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Source de données</InputLabel>
                  <Select
                    value={apiType}
                    onChange={(e) => setApiType(e.target.value)}
                    label="Source de données"
                  >
                    <MenuItem value="yelp">Yelp Fusion</MenuItem>
                    <MenuItem value="geoapify">Geoapify</MenuItem>
                    <MenuItem value="foursquare">Foursquare</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
                  sx={{ 
                    height: '56px',
                    bgcolor: '#1976d2',
                    '&:hover': { bgcolor: '#1565c0' }
                  }}
                >
                  {loading ? 'Recherche en cours...' : 'Rechercher'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>

        {/* Message d'erreur */}
        {error && (
          <Paper sx={{ p: 3, mb: 4, bgcolor: '#ffebee', border: '1px solid #ef5350' }}>
            <Typography color="error">{error}</Typography>
          </Paper>
        )}

        {/* Résultats */}
        {businesses.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="body1" color="text.secondary">
                <strong>{total}</strong> résultats trouvés pour "<strong>{keyword}</strong>" à <strong>{location}</strong>
              </Typography>
              <Chip 
                label={`${savedCount} sauvegardées`} 
                color="success" 
                variant="outlined"
              />
            </Box>

            <Grid container spacing={3}>
              {businesses.map((business, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card 
                    sx={{ 
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4
                      }
                    }}
                  >
                    {/* Image */}
                    <CardMedia
                      component="img"
                      height="200"
                      image={business.image || 'https://via.placeholder.com/400x200?text=No+Image'}
                      alt={business.name}
                      sx={{ objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x200?text=No+Image';
                      }}
                    />

                    {/* Badge Note */}
                    {business.rating > 0 && (
                      <Chip
                        icon={<Star sx={{ fontSize: 16, color: '#ffc107 !important' }} />}
                        label={`${business.rating} (${business.review_count || 0})`}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          bgcolor: 'white',
                          fontWeight: 600,
                          boxShadow: 1
                        }}
                      />
                    )}

                    <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                      {/* Nom de l'entreprise */}
                      <Typography 
                        variant="h6" 
                        component="h3" 
                        gutterBottom 
                        fontWeight="600"
                        sx={{ 
                          fontSize: '1.1rem',
                          mb: 1.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical'
                        }}
                      >
                        {business.name}
                      </Typography>

                      {/* Catégorie */}
                      {business.category && (
                        <Chip 
                          label={business.category}
                          size="small"
                          sx={{ 
                            mb: 2,
                            bgcolor: '#e3f2fd',
                            color: '#1976d2',
                            fontSize: '0.75rem',
                            fontWeight: 500
                          }}
                        />
                      )}

                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {/* Adresse */}
                        {business.address && (
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                            <LocationOn sx={{ fontSize: 18, color: '#666', mt: 0.2 }} />
                            <Typography 
                              variant="body2" 
                              color="text.secondary"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical'
                              }}
                            >
                              {business.address}
                            </Typography>
                          </Box>
                        )}

                        {/* Téléphone */}
                        {business.phone && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Phone sx={{ fontSize: 18, color: '#666' }} />
                            <Typography 
                              variant="body2" 
                              component="a" 
                              href={`tel:${business.phone}`}
                              sx={{ 
                                textDecoration: 'none', 
                                color: 'text.secondary',
                                '&:hover': { color: 'primary.main' }
                              }}
                            >
                              {business.phone}
                            </Typography>
                          </Box>
                        )}

                        {/* Site web */}
                        {business.website && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Language sx={{ fontSize: 18, color: '#666' }} />
                            <Typography 
                              variant="body2" 
                              component="a" 
                              href={business.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{ 
                                textDecoration: 'none', 
                                color: 'primary.main',
                                '&:hover': { textDecoration: 'underline' }
                              }}
                            >
                              Visiter le site web
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </Box>
        )}

        {/* Message si aucun résultat */}
        {!loading && businesses.length === 0 && keyword && location && !error && (
          <Paper sx={{ p: 8, textAlign: 'center' }}>
            <SearchIcon sx={{ fontSize: 80, color: '#ccc', mb: 2 }} />
            <Typography variant="h5" gutterBottom fontWeight="500">
              Aucun résultat trouvé
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Essayez avec d'autres mots-clés ou une autre localisation
            </Typography>
          </Paper>
        )}
      </Container>

      {/* Footer */}

      <Footer />

    </Box>
  );
}

export default Search;