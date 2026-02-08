/**
 * ReportDownload Component
 * Provides buttons to download VaR reports in PDF and Excel formats
 */

import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
  Download as DownloadIcon,
  Description as DescriptionIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { generatePDFReport, generateExcelReport, downloadReport } from '../services/api';
import { VaRResponse, PortfolioItem } from '../types';

interface ReportDownloadProps {
  varData: VaRResponse | null;
  portfolio: PortfolioItem[];
  portfolioValue: number;
}

type ReportType = 'pdf' | 'excel';

interface DownloadState {
  pdf: { loading: boolean; success: boolean; error: string | null };
  excel: { loading: boolean; success: boolean; error: string | null };
}

const ReportDownload: React.FC<ReportDownloadProps> = ({
  varData,
  portfolio,
  portfolioValue,
}) => {
  const [downloadState, setDownloadState] = useState<DownloadState>({
    pdf: { loading: false, success: false, error: null },
    excel: { loading: false, success: false, error: null },
  });
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Generate timestamp for filename
  const getTimestamp = () => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  };

  // Handle PDF download
  const handleDownloadPDF = async () => {
    if (!varData) {
      setSnackbar({ open: true, message: 'No VaR data available', severity: 'error' });
      return;
    }

    setDownloadState((prev) => ({
      ...prev,
      pdf: { loading: true, success: false, error: null },
    }));

    try {
      const blob = await generatePDFReport(varData);
      const filename = `VaR_Report_${getTimestamp()}.pdf`;
      downloadReport(blob, filename);
      
      setDownloadState((prev) => ({
        ...prev,
        pdf: { loading: false, success: true, error: null },
      }));
      setSnackbar({ open: true, message: 'PDF report downloaded successfully', severity: 'success' });
    } catch (error) {
      setDownloadState((prev) => ({
        ...prev,
        pdf: { loading: false, success: false, error: 'Failed to generate PDF' },
      }));
      setSnackbar({ open: true, message: 'Failed to generate PDF report', severity: 'error' });
    }
  };

  // Handle Excel download
  const handleDownloadExcel = async () => {
    if (!varData) {
      setSnackbar({ open: true, message: 'No VaR data available', severity: 'error' });
      return;
    }

    setDownloadState((prev) => ({
      ...prev,
      excel: { loading: false, success: false, error: null },
    }));

    try {
      const blob = await generateExcelReport(varData);
      const filename = `VaR_Report_${getTimestamp()}.xlsx`;
      downloadReport(blob, filename);
      
      setDownloadState((prev) => ({
        ...prev,
        excel: { loading: false, success: true, error: null },
      }));
      setSnackbar({ open: true, message: 'Excel report downloaded successfully', severity: 'success' });
    } catch (error) {
      setDownloadState((prev) => ({
        ...prev,
        excel: { loading: false, success: false, error: 'Failed to generate Excel' },
      }));
      setSnackbar({ open: true, message: 'Failed to generate Excel report', severity: 'error' });
    }
  };

  // Close snackbar
  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Check if data is available
  const hasData = varData && Object.keys(varData.var_metrics || {}).length > 0;

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        background: 'linear-gradient(135deg, #1e3a5f 0%, #0d2137 100%)',
        borderRadius: 2,
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      {/* Header */}
      <Box display="flex" alignItems="center" mb={2}>
        <DescriptionIcon sx={{ mr: 1, color: '#4fc3f7' }} />
        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
          Export Reports
        </Typography>
      </Box>

      {/* Report Summary */}
      {hasData && (
        <Box
          mb={3}
          p={2}
          sx={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderRadius: 1,
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
            Report Contents:
          </Typography>
          <List dense disablePadding>
            <ListItem disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <CheckCircleIcon sx={{ fontSize: 16, color: '#66bb6a' }} />
              </ListItemIcon>
              <ListItemText
                primary={`Portfolio: ${portfolio.length} stocks, $${portfolioValue.toLocaleString()}`}
                primaryTypographyProps={{ sx: { color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' } }}
              />
            </ListItem>
            <ListItem disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <CheckCircleIcon sx={{ fontSize: 16, color: '#66bb6a' }} />
              </ListItemIcon>
              <ListItemText
                primary={`VaR Metrics: ${Object.keys(varData.var_metrics).length} confidence levels`}
                primaryTypographyProps={{ sx: { color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' } }}
              />
            </ListItem>
            <ListItem disablePadding sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <CheckCircleIcon sx={{ fontSize: 16, color: '#66bb6a' }} />
              </ListItemIcon>
              <ListItemText
                primary={`Risk Contribution: ${Object.keys(varData.risk_contribution || {}).length} assets`}
                primaryTypographyProps={{ sx: { color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' } }}
              />
            </ListItem>
          </List>
        </Box>
      )}

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', my: 2 }} />

      {/* Download Buttons */}
      <Box display="flex" flexDirection="column" gap={2}>
        {/* PDF Button */}
        <Button
          fullWidth
          variant="contained"
          onClick={handleDownloadPDF}
          disabled={!hasData || downloadState.pdf.loading}
          startIcon={
            downloadState.pdf.loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <PdfIcon />
            )
          }
          sx={{
            py: 1.5,
            backgroundColor: '#ef5350',
            color: '#fff',
            fontWeight: 600,
            '&:hover': {
              backgroundColor: '#e53935',
            },
            '&:disabled': {
              backgroundColor: 'rgba(239, 83, 80, 0.3)',
              color: 'rgba(255,255,255,0.5)',
            },
          }}
        >
          {downloadState.pdf.loading ? 'Generating PDF...' : 'Download PDF Report'}
        </Button>

        {/* Excel Button */}
        <Button
          fullWidth
          variant="contained"
          onClick={handleDownloadExcel}
          disabled={!hasData || downloadState.excel.loading}
          startIcon={
            downloadState.excel.loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <ExcelIcon />
            )
          }
          sx={{
            py: 1.5,
            backgroundColor: '#66bb6a',
            color: '#fff',
            fontWeight: 600,
            '&:hover': {
              backgroundColor: '#57a55a',
            },
            '&:disabled': {
              backgroundColor: 'rgba(102, 187, 106, 0.3)',
              color: 'rgba(255,255,255,0.5)',
            },
          }}
        >
          {downloadState.excel.loading ? 'Generating Excel...' : 'Download Excel Report'}
        </Button>
      </Box>

      {/* Info Text */}
      <Box mt={2}>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', display: 'block' }}>
          • PDF: Formatted report with charts and analysis
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', display: 'block' }}>
          • Excel: Raw data for further analysis
        </Typography>
      </Box>

      {/* No Data Warning */}
      {!hasData && (
        <Alert
          severity="info"
          sx={{
            mt: 2,
            backgroundColor: 'rgba(79, 195, 247, 0.1)',
            color: '#fff',
            '& .MuiAlert-icon': { color: '#4fc3f7' },
          }}
        >
          Calculate VaR to enable report downloads
        </Alert>
      )}

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{
            backgroundColor: snackbar.severity === 'success' 
              ? 'rgba(102, 187, 106, 0.9)' 
              : 'rgba(239, 83, 80, 0.9)',
            color: '#fff',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

export default ReportDownload;
