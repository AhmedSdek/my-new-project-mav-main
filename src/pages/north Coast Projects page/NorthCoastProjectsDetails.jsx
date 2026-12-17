import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Stack,
  Typography,
  Paper,
  Divider,
  Grid,
  Button,
  Avatar,
  Dialog,
  IconButton,
  Slide,
  Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useGlobal } from "../../context/GlobalContext";

// Swiper Components & Styles
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

// Icons & Components
import ContactUsBtn from "../../comp/Contact Us/ContactUsBtn";
import MavLoading from "../../comp/Loading/MavLoading";
import ReactMarkdown from "react-markdown";
import MapIcon from "@mui/icons-material/Map";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange"; // أيقونة التحويل
// Transition for Popup
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const InfoBadge = ({ icon, label, value }) => (
  <Stack
    direction="row"
    spacing={1.5}
    alignItems="center"
    sx={{
      bgcolor: "#fff",
      p: 2,
      borderRadius: "16px",
      border: "1px solid #f0f0f0",
      boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
      flex: 1,
    }}>
    <Box
      sx={{
        fontSize: "1.5rem",
        bgcolor: "#f8f9fa",
        p: 1,
        borderRadius: "12px",
      }}>
      {icon}
    </Box>
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 500 }}>
        {label}
      </Typography>
      <Typography variant="body1" fontWeight="800" sx={{ color: "#333" }}>
        {value}
      </Typography>
    </Box>
  </Stack>
);

function NorthCoastProjectsDetails() {
  const { id } = useParams();
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const isAr = lang === "ar";
  const [northCoast, setNorthCoast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openMasterPlan, setOpenMasterPlan] = useState(false);
  const [currency, setCurrency] = useState("EGP"); // العملة الافتراضية
  const exchangeRate = 50; // سعر الدولار الافتراضي (يمكنك تغييره حسب السوق)

  const toggleCurrency = () => {
    setCurrency((prev) => (prev === "EGP" ? "USD" : "EGP"));
  };

  // حساب السعر بناءً على العملة المختارة
  const displayPrice = (price) => {
    if (currency === "USD") {
      return (price / exchangeRate).toLocaleString(undefined, {
        maximumFractionDigits: 0,
      });
    }
    return Number(price).toLocaleString();
  };
  useEffect(() => {
    const fetchnorthcoast = async () => {
      try {
        const docRef = doc(db, "northcoast", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setNorthCoast({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchnorthcoast();
  }, [id]);

  if (error)
    return (
      <Typography color="error" sx={{ py: 10, textAlign: "center" }}>
        Error: {error}
      </Typography>
    );

  return (
    <Box sx={{ bgcolor: "#fbfcfd", minHeight: "100vh" }}>
      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
          }}>
          <MavLoading />
        </Box>
      ) : northCoast ? (
        <Stack sx={{ padding: { xs: "70px 0 40px", md: "100px 0 60px" } }}>
          <Container maxWidth="lg">
            {/* --- المطور والعنوان (Top Section) --- */}
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems="flex-end"
              sx={{ mb: 3 }}
              spacing={2}>
              <Box sx={{ textAlign: isAr ? "right" : "left", width: "100%" }}>
                <Typography
                  variant="h3"
                  fontWeight={900}
                  sx={{
                    fontSize: { xs: "2rem", md: "3rem" },
                    color: "#1A2027",
                    mb: 1.5,
                  }}>
                  {northCoast.compoundName[lang]}
                </Typography>

                <Stack direction="row" spacing={2} alignItems="center">
                  <Stack
                    component={Link}
                    to={`/developers/${northCoast.developer.devName.en}`}
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{
                      textDecoration: "none",
                      color: "inherit",
                      bgcolor: "#fff",
                      p: "6px 15px",
                      borderRadius: "50px",
                      border: "1px solid #eee",
                    }}>
                    <Avatar
                      src={
                        Array.isArray(northCoast.devIcon)
                          ? northCoast.devIcon[0]
                          : northCoast.devIcon
                      }
                      sx={{ width: 32, height: 32 }}
                    />
                    <Typography variant="subtitle2" fontWeight="700">
                      {northCoast.developer.devName[lang]}
                    </Typography>
                  </Stack>
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ height: 20, my: "auto" }}
                  />
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    📍 {northCoast.Location[lang]}
                  </Typography>
                </Stack>
              </Box>

              <Box sx={{ textAlign: isAr ? "left" : "right" }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent={isAr ? "flex-start" : "flex-end"}>
                  <Tooltip title={isAr ? "تحويل العملة" : "Convert Currency"}>
                    <IconButton
                      onClick={toggleCurrency}
                      sx={{
                        bgcolor: "primary.main",
                        color: "#fff",
                        "&:hover": { bgcolor: "primary.dark" },
                        width: 35,
                        height: 35,
                      }}>
                      <CurrencyExchangeIcon sx={{ fontSize: "1.2rem" }} />
                    </IconButton>
                  </Tooltip>
                  <Typography
                    variant="h3"
                    sx={{
                      color: "#2E7D32",
                      fontWeight: 900,
                      fontSize: { xs: "1.8rem", md: "2.5rem" },
                    }}>
                    {displayPrice(northCoast.price)}
                    <Typography
                      component="span"
                      sx={{
                        fontSize: "1rem",
                        ml: 1,
                        color: "text.secondary",
                        fontWeight: 700,
                      }}>
                      {currency === "EGP"
                        ? isAr
                          ? "ج.م"
                          : "EGP"
                        : isAr
                        ? "دولار"
                        : "USD"}
                    </Typography>
                  </Typography>
                </Stack>
              </Box>
            </Stack>

            {/* --- Improved Swiper Slider --- */}
            <Box
              sx={{
                borderRadius: "32px",
                overflow: "hidden",
                mb: 4,
                boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
                position: "relative",
              }}>
              <Swiper
                modules={[Navigation, Pagination, Autoplay, EffectFade]}
                navigation
                pagination={{ clickable: true }}
                autoplay={{ delay: 4000 }}
                loop={true}
                style={{
                  height: "550px",
                  width: "100%",
                  "--swiper-navigation-color": "#fff",
                  "--swiper-pagination-color": "#fff",
                }}>
                {northCoast.img.map((image, index) => (
                  <SwiperSlide key={index}>
                    <Box
                      sx={{
                        width: "100%",
                        height: "100%",
                        position: "relative",
                      }}>
                      <Box
                        sx={{
                          position: "absolute",
                          inset: 0,
                          background:
                            "linear-gradient(to bottom, transparent 70%, rgba(0,0,0,0.4) 100%)",
                          zIndex: 1,
                        }}
                      />
                      <img
                        src={image}
                        alt={`Slide ${index}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </Box>
                  </SwiperSlide>
                ))}
              </Swiper>
            </Box>

            <Paper
              elevation={0}
              sx={{
                borderRadius: "32px",
                p: { xs: 3, md: 6 },
                border: "1px solid #f0f0f0",
                bgcolor: "#fff",
              }}>
              {/* Stats Grid */}
              <Grid container spacing={2.5} sx={{ mb: 6 }}>
                <Grid item xs={6} md={2.4}>
                  <InfoBadge
                    icon="📐"
                    label={isAr ? "المساحة" : "Area"}
                    value={`${northCoast.Area} m²`}
                  />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <InfoBadge
                    icon="🛌"
                    label={isAr ? "الغرف" : "Beds"}
                    value={northCoast.Bed[lang]}
                  />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <InfoBadge
                    icon="🚿"
                    label={isAr ? "الحمامات" : "Baths"}
                    value={northCoast.Bath[lang]}
                  />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <InfoBadge
                    icon="👥"
                    label={isAr ? "الأفراد" : "Capacity"}
                    value={northCoast.peopleNumber}
                  />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <InfoBadge
                    icon="🔖"
                    label={isAr ? "المرجع" : "Ref"}
                    value={`#${northCoast.refNum}`}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={6}>
                {/* Description */}
                <Grid item xs={12} md={7}>
                  <Typography
                    variant="h5"
                    fontWeight="900"
                    sx={{
                      mb: 3,
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      textAlign: isAr ? "right" : "left",
                    }}>
                    <Box
                      sx={{
                        width: 4,
                        height: 24,
                        bgcolor: "primary.main",
                        borderRadius: 2,
                      }}
                    />
                    {isAr ? "عن المشروع" : "About Project"}
                  </Typography>
                  <Box
                    sx={{
                      textAlign: isAr ? "right" : "left",
                      color: "#555",
                      lineHeight: 1.9,
                      fontSize: "1.1rem",
                    }}>
                    <ReactMarkdown>{northCoast.Dis[lang]}</ReactMarkdown>
                  </Box>
                </Grid>

                {/* Master Plan Section */}
                <Grid item xs={12} md={5}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: "24px",
                      bgcolor: "#f8f9fa",
                      border: "1px dashed #ccc",
                      textAlign: "center",
                    }}>
                    <Typography variant="h6" fontWeight="800" gutterBottom>
                      {isAr ? "المخطط العام" : "Master Plan"}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 3 }}>
                      {isAr
                        ? "اضغط للمعاينة الكاملة للمشروع"
                        : "Click to view the full project layout"}
                    </Typography>
                    <Box
                      sx={{
                        position: "relative",
                        cursor: "pointer",
                        borderRadius: "16px",
                        overflow: "hidden",
                        "&:hover .overlay": { opacity: 1 },
                      }}
                      onClick={() => setOpenMasterPlan(true)}>
                      <img
                        src={northCoast?.Masterimg}
                        alt="Master Plan Preview"
                        style={{
                          width: "100%",
                          height: "200px",
                          objectFit: "cover",
                          borderRadius: "16px",
                        }}
                      />
                      <Box
                        className="overlay"
                        sx={{
                          position: "absolute",
                          inset: 0,
                          bgcolor: "rgba(0,0,0,0.4)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: 0,
                          transition: "0.3s",
                        }}>
                        <Button
                          variant="contained"
                          startIcon={<ZoomInIcon />}
                          sx={{ borderRadius: "50px", textTransform: "none" }}>
                          {isAr ? "تكبير المخطط" : "Maximize"}
                        </Button>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              {/* Map Section */}
              <Box sx={{ mt: 8 }}>
                <Stack
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  sx={{ mb: 3 }}>
                  <MapIcon color="primary" sx={{ fontSize: "2rem" }} />
                  <Typography variant="h5" fontWeight="900">
                    {isAr ? "الموقع الجغرافي" : "Project Location"}
                  </Typography>
                </Stack>
                <Box
                  component="iframe"
                  sx={{
                    width: "100%",
                    height: "450px",
                    borderRadius: "32px",
                    border: "none",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
                  }}
                  src={`https://maps.google.com/maps?q=${northCoast.googleMap}&z=15&output=embed`}
                />
              </Box>

              {/* Bottom CTA */}
              <Stack
                sx={{
                  mt: 8,
                  p: { xs: 4, md: 6 },
                  bgcolor: "#1A2027",
                  borderRadius: "32px",
                  alignItems: "center",
                  color: "#fff",
                  textAlign: "center",
                }}>
                <Typography variant="h4" fontWeight="800" sx={{ mb: 1 }}>
                  {isAr ? "هل لديك استفسار؟" : "Have any questions?"}
                </Typography>
                <Typography variant="body1" sx={{ mb: 4, opacity: 0.8 }}>
                  {isAr
                    ? "فريقنا متاح لمساعدتك في اختيار وحدتك المثالية"
                    : "Our team is here to help you choose your perfect unit"}
                </Typography>
                <ContactUsBtn
                  sectionName="Property-Detail-Final"
                  sectionData={northCoast}
                />
              </Stack>
            </Paper>
          </Container>
        </Stack>
      ) : null}

      {/* --- Master Plan Pop-up (Dialog) --- */}
      <Dialog
        fullWidth
        maxWidth="lg"
        open={openMasterPlan}
        onClose={() => setOpenMasterPlan(false)}
        TransitionComponent={Transition}
        PaperProps={{
          sx: {
            borderRadius: "24px",
            overflow: "hidden",
            position: "relative",
          },
        }}>
        <IconButton
          onClick={() => setOpenMasterPlan(false)}
          sx={{
            position: "absolute",
            right: 16,
            top: 16,
            bgcolor: "rgba(255,255,255,0.8)",
            "&:hover": { bgcolor: "#fff" },
            zIndex: 10,
          }}>
          <CloseIcon />
        </IconButton>
        <Box
          sx={{
            p: 1,
            bgcolor: "#000",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "60vh",
          }}>
          <img
            src={northCoast?.Masterimg}
            alt="Master Plan Full"
            style={{
              maxWidth: "100%",
              maxHeight: "90vh",
              objectFit: "contain",
            }}
          />
        </Box>
        <Box sx={{ p: 2, textAlign: "center", bgcolor: "#fff" }}>
          <Typography variant="h6" fontWeight="700">
            {isAr ? "المخطط العام التفصيلي" : "Detailed Master Plan"} -{" "}
            {northCoast?.compoundName[lang]}
          </Typography>
        </Box>
      </Dialog>
    </Box>
  );
}

export default NorthCoastProjectsDetails;
