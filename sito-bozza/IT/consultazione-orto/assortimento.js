// Selezione da GardenTrack CC BY 4.0 e OpenPlantDB CC0. Vedi fonti.html.
const assortment = [
  {
    "idFontePrincipale": "tomato",
    "nome": "Pomodoro",
    "categoria": "ortaggi",
    "specie": "Solanum lycopersicum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "tomato",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 7
          },
          "days_to_germination": {
            "max": 12,
            "min": 6
          }
        }
      },
      "openplantdb": {
        "id": "tomato",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 5,
          "max": 10
        },
        "germination_soil_temp_f": {
          "min": 70,
          "max": 85
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -8,
            "max": -6
          }
        }
      }
    },
    "alias": [
      "Tomatoes (staked or caged)",
      "Tomato",
      "tomato",
      "pomodori"
    ]
  },
  {
    "idFontePrincipale": "lettuce-leaf",
    "nome": "Lattuga da foglia",
    "categoria": "ortaggi",
    "specie": "Lactuca sativa",
    "datiPerFonte": {
      "gardentrack": {
        "id": "lettuce-leaf",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 4
          },
          "transplant_days_after_last_frost": 0,
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -28
          },
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Lettuce, leaf",
      "Leaf Lettuce",
      "lettuce-leaf"
    ]
  },
  {
    "idFontePrincipale": "beans-bush",
    "nome": "Fagiolino nano",
    "categoria": "ortaggi",
    "specie": "Phaseolus vulgaris",
    "datiPerFonte": {
      "gardentrack": {
        "id": "beans-bush",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 7
          },
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Beans, bush",
      "Bush Bean",
      "beans-bush",
      "fagiolini",
      "green bean",
      "snap bean"
    ]
  },
  {
    "idFontePrincipale": "carrot",
    "nome": "Carota",
    "categoria": "ortaggi",
    "specie": "Daucus carota subsp. sativus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "carrot",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -21
          },
          "direct_sow_days_relative_first_frost": {
            "max": -70,
            "min": -84
          },
          "days_to_germination": {
            "max": 21,
            "min": 14
          }
        }
      },
      "openplantdb": {
        "id": "carrot",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 21
        },
        "germination_soil_temp_f": {
          "min": 45,
          "max": 85
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -3,
            "max": 2
          }
        }
      }
    },
    "alias": [
      "Carrots",
      "Carrot",
      "carrot"
    ]
  },
  {
    "idFontePrincipale": "radish",
    "nome": "Ravanello",
    "categoria": "ortaggi",
    "specie": "Raphanus raphanistrum subsp. sativus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "radish",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -21
          },
          "days_to_germination": {
            "max": 10,
            "min": 5
          }
        }
      }
    },
    "alias": [
      "Radishes",
      "Radish",
      "radish",
      "ravanelli",
      "rapanello"
    ]
  },
  {
    "idFontePrincipale": "spinach",
    "nome": "Spinacio",
    "categoria": "ortaggi",
    "specie": "Spinacia oleracea",
    "datiPerFonte": {
      "gardentrack": {
        "id": "spinach",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -21
          },
          "direct_sow_days_relative_first_frost": {
            "max": -36,
            "min": -68
          },
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "spinach",
        "sow_method": "direct",
        "sun": "partial",
        "days_to_germination": {
          "min": 7,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 45,
          "max": 65
        },
        "planting": {
          "anchor": "soil_workable",
          "weeks": {
            "min": -4,
            "max": 0
          }
        }
      }
    },
    "alias": [
      "Spinach",
      "spinach",
      "spinaci"
    ]
  },
  {
    "idFontePrincipale": "squash-summer",
    "nome": "Zucchina",
    "categoria": "ortaggi",
    "specie": "Cucurbita pepo",
    "datiPerFonte": {
      "gardentrack": {
        "id": "squash-summer",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": 14,
          "start_indoors_weeks_before_transplant": 3,
          "direct_sow_days_relative_last_frost": 14,
          "days_to_germination": {
            "max": 12,
            "min": 3
          }
        }
      }
    },
    "alias": [
      "Squash, summer (zucchini / courgette)",
      "Summer Squash",
      "squash-summer",
      "zucchine",
      "courgette",
      "zucchini"
    ]
  },
  {
    "idFontePrincipale": "cucumbers",
    "nome": "Cetriolo",
    "categoria": "ortaggi",
    "specie": "Cucumis sativus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "cucumbers",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": 4,
          "transplant_days_after_last_frost": 14,
          "start_indoors_weeks_before_transplant": 3,
          "direct_sow_days_relative_last_frost": 14,
          "days_to_germination": {
            "max": 10,
            "min": 5
          }
        }
      }
    },
    "alias": [
      "Cucumbers",
      "Cucumber",
      "cucumbers"
    ]
  },
  {
    "idFontePrincipale": "eggplant",
    "nome": "Melanzana",
    "categoria": "ortaggi",
    "specie": "Solanum melongena",
    "datiPerFonte": {
      "gardentrack": {
        "id": "eggplant",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 21,
            "min": 14
          },
          "days_to_germination": {
            "max": 14,
            "min": 5
          }
        }
      },
      "openplantdb": {
        "id": "eggplant",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 7,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 75,
          "max": 90
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -10,
            "max": -8
          }
        }
      }
    },
    "alias": [
      "Eggplant (aubergine)",
      "Eggplant",
      "eggplant"
    ]
  },
  {
    "idFontePrincipale": "pepper",
    "nome": "Peperone",
    "categoria": "ortaggi",
    "specie": "Capsicum annuum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "pepper",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 6
          },
          "transplant_days_after_last_frost": 14,
          "days_to_germination": {
            "max": 28,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "pepper",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 75,
          "max": 85
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -10,
            "max": -8
          }
        }
      }
    },
    "alias": [
      "Peppers (capsicum)",
      "Pepper",
      "pepper",
      "peperoni",
      "bell pepper"
    ]
  },
  {
    "idFontePrincipale": "pumpkins",
    "nome": "Zucca",
    "categoria": "ortaggi",
    "specie": "Cucurbita pepo",
    "datiPerFonte": {
      "gardentrack": {
        "id": "pumpkins",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": 14,
          "start_indoors_weeks_before_transplant": 4,
          "direct_sow_days_relative_last_frost": 14,
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Pumpkins",
      "Pumpkin",
      "pumpkins"
    ]
  },
  {
    "idFontePrincipale": "peas",
    "nome": "Pisello",
    "categoria": "ortaggi",
    "specie": "Lathyrus oleraceus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "peas",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -28,
            "min": -42
          },
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Peas",
      "Pea",
      "peas"
    ]
  },
  {
    "idFontePrincipale": "fava",
    "nome": "Fava",
    "categoria": "ortaggi",
    "specie": "Vicia faba",
    "datiPerFonte": {
      "gardentrack": {
        "id": "fava",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -42
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Fava bean (broad bean)",
      "Fava bean",
      "fava"
    ]
  },
  {
    "idFontePrincipale": "onion",
    "nome": "Cipolla",
    "categoria": "ortaggi",
    "specie": "Allium cepa",
    "datiPerFonte": {
      "gardentrack": {
        "id": "onion",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": 8,
          "transplant_days_after_last_frost": -28,
          "start_indoors_weeks_before_transplant": 8,
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -28
          },
          "days_to_germination": {
            "max": 21,
            "min": 14
          }
        }
      },
      "openplantdb": {
        "id": "onion",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 60,
          "max": 75
        },
        "planting": {
          "anchor": "soil_workable",
          "weeks": {
            "min": -10,
            "max": -8
          }
        }
      }
    },
    "alias": [
      "Onion",
      "onion"
    ]
  },
  {
    "idFontePrincipale": "garlic",
    "nome": "Aglio",
    "categoria": "ortaggi",
    "specie": "Allium sativum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "garlic",
        "datiTempiOriginali": {}
      },
      "openplantdb": {
        "id": "garlic",
        "sow_method": "bulb",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": 50,
          "max": 70
        },
        "planting": {
          "anchor": "first_frost",
          "weeks": {
            "min": -6,
            "max": -4
          }
        }
      }
    },
    "alias": [
      "Garlic",
      "garlic"
    ]
  },
  {
    "idFontePrincipale": "leek",
    "nome": "Porro",
    "categoria": "ortaggi",
    "specie": "Allium ampeloprasum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "leek",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": -14,
            "min": -21
          },
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -28
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Leek",
      "leek"
    ]
  },
  {
    "idFontePrincipale": "potato",
    "nome": "Patata",
    "categoria": "ortaggi",
    "specie": "Solanum tuberosum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "potato",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -21
          }
        }
      },
      "openplantdb": {
        "id": "potato",
        "sow_method": "tuber",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": 45,
          "max": 70
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -4,
            "max": -2
          }
        }
      }
    },
    "alias": [
      "Potatoes",
      "Potato",
      "potato"
    ]
  },
  {
    "idFontePrincipale": "beets",
    "nome": "Barbabietola",
    "categoria": "ortaggi",
    "specie": "Beta vulgaris Garden Beet Group",
    "datiPerFonte": {
      "gardentrack": {
        "id": "beets",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -21
          },
          "days_to_germination": {
            "max": 15,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Beets",
      "Beet",
      "beets"
    ]
  },
  {
    "idFontePrincipale": "chard-swiss",
    "nome": "Bietola",
    "categoria": "ortaggi",
    "specie": "Beta vulgaris Leaf Beet Group",
    "datiPerFonte": {
      "gardentrack": {
        "id": "chard-swiss",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 5
          },
          "transplant_days_after_last_frost": 0,
          "direct_sow_days_relative_last_frost": {
            "max": -21,
            "min": -28
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Chard, Swiss",
      "Swiss Chard",
      "chard-swiss"
    ]
  },
  {
    "idFontePrincipale": "broccoli",
    "nome": "Broccolo",
    "categoria": "ortaggi",
    "specie": "Brassica oleracea Cauliflower & Broccoli Group",
    "datiPerFonte": {
      "gardentrack": {
        "id": "broccoli",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": -14,
            "min": -28
          },
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -21
          },
          "days_to_germination": {
            "max": 20,
            "min": 4
          }
        }
      }
    },
    "alias": [
      "Broccoli",
      "broccoli"
    ]
  },
  {
    "idFontePrincipale": "cauliflower",
    "nome": "Cavolfiore",
    "categoria": "ortaggi",
    "specie": "Brassica oleracea Cauliflower & Broccoli Group",
    "datiPerFonte": {
      "gardentrack": {
        "id": "cauliflower",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": -7,
            "min": -28
          },
          "days_to_germination": {
            "max": 14,
            "min": 5
          }
        }
      }
    },
    "alias": [
      "Cauliflower",
      "cauliflower"
    ]
  },
  {
    "idFontePrincipale": "cabbage",
    "nome": "Cavolo cappuccio",
    "categoria": "ortaggi",
    "specie": "Brassica oleracea Cabbage Group",
    "datiPerFonte": {
      "gardentrack": {
        "id": "cabbage",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": -7,
            "min": -21
          },
          "direct_sow_days_relative_last_frost": -28,
          "days_to_germination": {
            "max": 8,
            "min": 5
          }
        }
      }
    },
    "alias": [
      "Cabbage",
      "cabbage"
    ]
  },
  {
    "idFontePrincipale": "cavolo-verza",
    "nome": "Cavolo verza",
    "categoria": "ortaggi",
    "specie": "Brassica oleracea var. sabauda",
    "datiPerFonte": {},
    "alias": ["verza", "cavolo di Savoia", "Savoy cabbage"]
  },
  {
    "idFontePrincipale": "arugula",
    "nome": "Rucola",
    "categoria": "ortaggi",
    "specie": "Eruca sativa",
    "datiPerFonte": {
      "gardentrack": {
        "id": "arugula",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -28
          },
          "days_to_germination": {
            "max": 7,
            "min": 5
          }
        }
      }
    },
    "alias": [
      "Arugula (rocket)",
      "Arugula",
      "arugula"
    ]
  },
  {
    "idFontePrincipale": "radicchio",
    "nome": "Radicchio",
    "categoria": "ortaggi",
    "specie": "Cichorium intybus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "radicchio",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 5
          },
          "transplant_days_after_last_frost": 0,
          "direct_sow_days_relative_last_frost": {
            "max": -21,
            "min": -28
          },
          "days_to_germination": {
            "max": 14,
            "min": 5
          }
        }
      }
    },
    "alias": [
      "Radicchio",
      "radicchio"
    ]
  },
  {
    "idFontePrincipale": "artichoke",
    "nome": "Carciofo",
    "categoria": "ortaggi",
    "specie": "Cynara cardunculus var. scolymus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "artichoke",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 12,
            "min": 8
          },
          "transplant_days_after_last_frost": {
            "max": -21,
            "min": -28
          },
          "days_to_germination": {
            "max": 12,
            "min": 8
          }
        }
      }
    },
    "alias": [
      "Globe artichoke",
      "artichoke"
    ]
  },
  {
    "idFontePrincipale": "celery",
    "nome": "Sedano",
    "categoria": "ortaggi",
    "specie": "Apium graveolens",
    "datiPerFonte": {
      "gardentrack": {
        "id": "celery",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 12,
            "min": 8
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": 0,
          "days_to_germination": {
            "max": 21,
            "min": 14
          }
        }
      }
    },
    "alias": [
      "Celery",
      "celery"
    ]
  },
  {
    "idFontePrincipale": "basil",
    "nome": "Basilico",
    "categoria": "aromatiche",
    "specie": "Ocimum basilicum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "basil",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 4
          },
          "transplant_days_after_last_frost": 14,
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 14,
            "min": 5
          }
        }
      },
      "openplantdb": {
        "id": "basil",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 5,
          "max": 10
        },
        "germination_soil_temp_f": {
          "min": 65,
          "max": 85
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -6,
            "max": -4
          }
        }
      }
    },
    "alias": [
      "Basil",
      "basil"
    ]
  },
  {
    "idFontePrincipale": "parsley",
    "nome": "Prezzemolo",
    "categoria": "aromatiche",
    "specie": "Petroselinum crispum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "parsley",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -14
          },
          "days_to_germination": {
            "max": 35,
            "min": 14
          }
        }
      },
      "openplantdb": {
        "id": "parsley",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 14,
          "max": 28
        },
        "germination_soil_temp_f": {
          "min": 50,
          "max": 70
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -4,
            "max": -2
          }
        }
      }
    },
    "alias": [
      "Parsley",
      "parsley"
    ]
  },
  {
    "idFontePrincipale": "rosemary",
    "nome": "Rosmarino",
    "categoria": "aromatiche",
    "specie": "Salvia rosmarinus (syn. Rosmarinus officinalis)",
    "datiPerFonte": {
      "gardentrack": {
        "id": "rosemary",
        "datiTempiOriginali": {
          "days_to_germination": {
            "max": 21,
            "min": 14
          }
        }
      }
    },
    "alias": [
      "Rosemary",
      "rosemary"
    ]
  },
  {
    "idFontePrincipale": "sage",
    "nome": "Salvia",
    "categoria": "aromatiche",
    "specie": "Salvia officinalis",
    "datiPerFonte": {
      "gardentrack": {
        "id": "sage",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 21,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "sage",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 21
        },
        "germination_soil_temp_f": {
          "min": 60,
          "max": 70
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -8,
            "max": -6
          }
        }
      }
    },
    "alias": [
      "Sage (garden/common sage)",
      "Sage",
      "sage"
    ]
  },
  {
    "idFontePrincipale": "thyme",
    "nome": "Timo",
    "categoria": "aromatiche",
    "specie": "Thymus vulgaris",
    "datiPerFonte": {
      "gardentrack": {
        "id": "thyme",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 8
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 21,
            "min": 14
          }
        }
      }
    },
    "alias": [
      "Thyme",
      "thyme"
    ]
  },
  {
    "idFontePrincipale": "oregano",
    "nome": "Origano",
    "categoria": "aromatiche",
    "specie": "Origanum vulgare",
    "datiPerFonte": {
      "gardentrack": {
        "id": "oregano",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 8
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Oregano",
      "oregano"
    ]
  },
  {
    "idFontePrincipale": "mint",
    "nome": "Menta",
    "categoria": "aromatiche",
    "specie": "Mentha spp. (spearmint / peppermint)",
    "datiPerFonte": {
      "gardentrack": {
        "id": "mint",
        "datiTempiOriginali": {}
      }
    },
    "alias": [
      "Mint",
      "mint"
    ]
  },
  {
    "idFontePrincipale": "chives",
    "nome": "Erba cipollina",
    "categoria": "aromatiche",
    "specie": "Allium schoenoprasum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "chives",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": -14
          },
          "days_to_germination": {
            "max": 21,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "chives",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 60,
          "max": 70
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -6,
            "max": -4
          }
        }
      }
    },
    "alias": [
      "Chives (common chives)",
      "Chive",
      "Chives",
      "chives"
    ]
  },
  {
    "idFontePrincipale": "dill",
    "nome": "Aneto",
    "categoria": "aromatiche",
    "specie": "Anethum graveolens",
    "datiPerFonte": {
      "gardentrack": {
        "id": "dill",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -14
          },
          "days_to_germination": {
            "max": 21,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "dill",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 7,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 60,
          "max": 75
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -4,
            "max": -2
          }
        }
      }
    },
    "alias": [
      "Dill",
      "dill"
    ]
  },
  {
    "idFontePrincipale": "lavender",
    "nome": "Lavanda",
    "categoria": "aromatiche",
    "specie": "Lavandula angustifolia",
    "datiPerFonte": {
      "gardentrack": {
        "id": "lavender",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 21,
            "min": 14
          }
        }
      }
    },
    "alias": [
      "English Lavender",
      "lavender",
      "lavanda inglese"
    ]
  },
  {
    "idFontePrincipale": "zinnia",
    "nome": "Zinnia",
    "categoria": "fiori",
    "specie": "Zinnia elegans",
    "datiPerFonte": {
      "gardentrack": {
        "id": "zinnia",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 4
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 8,
            "min": 3
          }
        }
      },
      "openplantdb": {
        "id": "zinnia",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 5,
          "max": 7
        },
        "germination_soil_temp_f": {
          "min": 70,
          "max": 80
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": 0,
            "max": 1
          }
        }
      }
    },
    "alias": [
      "Zinnia (common zinnia)",
      "Zinnia",
      "zinnia"
    ]
  },
  {
    "idFontePrincipale": "sunflower",
    "nome": "Girasole",
    "categoria": "fiori",
    "specie": "Helianthus annuus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "sunflower",
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Sunflower",
      "sunflower",
      "girasoli"
    ]
  },
  {
    "idFontePrincipale": "french-marigold",
    "nome": "Tagete",
    "categoria": "fiori",
    "specie": "Tagetes patula",
    "datiPerFonte": {
      "gardentrack": {
        "id": "french-marigold",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 4
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 7,
            "min": 5
          }
        }
      }
    },
    "alias": [
      "French marigolds",
      "French marigold",
      "french-marigold"
    ]
  },
  {
    "idFontePrincipale": "nasturtium",
    "nome": "Nasturzio",
    "categoria": "fiori",
    "specie": "Tropaeolum majus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "nasturtium",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 4
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": -7
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "nasturtium",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 7,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 55,
          "max": 65
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -2,
            "max": 0
          }
        }
      }
    },
    "alias": [
      "Nasturtium",
      "nasturtium"
    ]
  },
  {
    "idFontePrincipale": "cosmos",
    "nome": "Cosmea",
    "categoria": "fiori",
    "specie": "Cosmos bipinnatus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "cosmos",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 21,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Cosmos (garden cosmos)",
      "Cosmos",
      "cosmos"
    ]
  },
  {
    "idFontePrincipale": "cornflower",
    "nome": "Fiordaliso",
    "categoria": "fiori",
    "specie": "Centaurea cyanus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "cornflower",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 7,
            "min": -7
          },
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -14
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        }
      }
    },
    "alias": [
      "Cornflower (bachelor's button)",
      "Cornflower",
      "cornflower"
    ]
  },
  {
    "idFontePrincipale": "petunia",
    "nome": "Petunia",
    "categoria": "fiori",
    "specie": "Petunia × hybrida",
    "datiPerFonte": {
      "gardentrack": {
        "id": "petunia",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 12,
            "min": 8
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "petunia",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 70,
          "max": 75
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -10,
            "max": -8
          }
        }
      }
    },
    "alias": [
      "Petunia",
      "petunia"
    ]
  },
  {
    "idFontePrincipale": "snapdragon",
    "nome": "Bocca di leone",
    "categoria": "fiori",
    "specie": "Antirrhinum majus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "snapdragon",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 7,
            "min": -14
          },
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -14
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        }
      },
      "openplantdb": {
        "id": "snapdragon",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 65,
          "max": 70
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -10,
            "max": -8
          }
        }
      }
    },
    "alias": [
      "Snapdragon (garden snapdragon)",
      "Snapdragon",
      "snapdragon"
    ]
  },
  {
    "idFontePrincipale": "calendula",
    "nome": "Calendula",
    "categoria": "fiori",
    "specie": "Calendula officinalis",
    "datiPerFonte": {
      "gardentrack": {
        "id": "calendula",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 7,
            "min": -7
          },
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -7
          },
          "days_to_germination": {
            "max": 15,
            "min": 5
          }
        }
      },
      "openplantdb": {
        "id": "calendula",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 7,
          "max": 14
        },
        "germination_soil_temp_f": {
          "min": 55,
          "max": 65
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -6,
            "max": -4
          }
        }
      }
    },
    "alias": [
      "Calendula (pot marigold)",
      "Calendula",
      "Calendula (Pot Marigold)",
      "calendula"
    ]
  },
  {
    "idFontePrincipale": "echinacea",
    "nome": "Echinacea",
    "categoria": "fiori",
    "specie": "Echinacea purpurea",
    "datiPerFonte": {
      "gardentrack": {
        "id": "echinacea",
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 21,
            "min": 0
          },
          "days_to_germination": {
            "max": 20,
            "min": 10
          }
        }
      },
      "openplantdb": {
        "id": "echinacea",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 21
        },
        "germination_soil_temp_f": {
          "min": 65,
          "max": 75
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -8,
            "max": -6
          }
        }
      }
    },
    "alias": [
      "Purple Coneflower",
      "Echinacea / Purple Coneflower",
      "echinacea"
    ]
  },
  {
    "idFontePrincipale": "strawberry",
    "nome": "Fragola",
    "categoria": "piante_da_frutto",
    "specie": "Fragaria × ananassa",
    "datiPerFonte": {
      "gardentrack": {
        "id": "strawberry",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 0,
            "min": -28
          }
        }
      }
    },
    "alias": [
      "Strawberry",
      "strawberry"
    ]
  },
  {
    "idFontePrincipale": "raspberry",
    "nome": "Lampone",
    "categoria": "piante_da_frutto",
    "specie": "Rubus idaeus",
    "datiPerFonte": {
      "gardentrack": {
        "id": "raspberry",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          }
        }
      }
    },
    "alias": [
      "Red Raspberry",
      "raspberry"
    ]
  },
  {
    "idFontePrincipale": "blueberry",
    "nome": "Mirtillo",
    "categoria": "piante_da_frutto",
    "specie": "Vaccinium corymbosum",
    "datiPerFonte": {
      "gardentrack": {
        "id": "blueberry",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          }
        }
      }
    },
    "alias": [
      "Blueberry",
      "blueberry"
    ]
  },
  {
    "idFontePrincipale": "fig",
    "nome": "Fico",
    "categoria": "piante_da_frutto",
    "specie": "Ficus carica",
    "datiPerFonte": {
      "gardentrack": {
        "id": "fig",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 28,
            "min": 0
          }
        }
      },
      "openplantdb": {
        "id": "fig",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": 0,
            "max": 4
          }
        }
      }
    },
    "alias": [
      "Fig",
      "fig"
    ]
  },
  {
    "idFontePrincipale": "apple",
    "nome": "Melo",
    "categoria": "piante_da_frutto",
    "specie": "Malus domestica",
    "datiPerFonte": {
      "gardentrack": {
        "id": "apple",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          }
        }
      },
      "openplantdb": {
        "id": "apple",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "spring",
          "weeks": {
            "min": -4,
            "max": 0
          }
        }
      }
    },
    "alias": [
      "Apple",
      "apple"
    ]
  },
  {
    "idFontePrincipale": "pear",
    "nome": "Pero",
    "categoria": "piante_da_frutto",
    "specie": "Pyrus communis",
    "datiPerFonte": {
      "gardentrack": {
        "id": "pear",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          }
        }
      },
      "openplantdb": {
        "id": "pear",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "spring",
          "weeks": {
            "min": -4,
            "max": 0
          }
        }
      }
    },
    "alias": [
      "European Pear",
      "Pear",
      "pear"
    ]
  },
  {
    "idFontePrincipale": "peach",
    "nome": "Pesco",
    "categoria": "piante_da_frutto",
    "specie": "Prunus persica",
    "datiPerFonte": {
      "gardentrack": {
        "id": "peach",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": -14,
            "min": -120
          }
        }
      },
      "openplantdb": {
        "id": "peach",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "spring",
          "weeks": {
            "min": -4,
            "max": 0
          }
        }
      }
    },
    "alias": [
      "Peach",
      "peach"
    ]
  },
  {
    "idFontePrincipale": "cherry",
    "nome": "Ciliegio",
    "categoria": "piante_da_frutto",
    "specie": "Prunus avium (sweet cherry); Prunus cerasus (sour/tart cherry)",
    "datiPerFonte": {
      "gardentrack": {
        "id": "cherry",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          }
        }
      }
    },
    "alias": [
      "Cherry (Sweet & Sour/Tart)",
      "Cherry",
      "cherry"
    ]
  },
  {
    "idFontePrincipale": "lemon",
    "nome": "Limone",
    "categoria": "piante_da_frutto",
    "specie": "Citrus limon",
    "datiPerFonte": {
      "gardentrack": {
        "id": "lemon",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 30,
            "min": 0
          }
        }
      },
      "openplantdb": {
        "id": "lemon",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": 2,
            "max": 8
          }
        }
      }
    },
    "alias": [
      "Lemon",
      "lemon"
    ]
  },
  {
    "idFontePrincipale": "grape",
    "nome": "Vite",
    "categoria": "piante_da_frutto",
    "specie": "Vitis spp.",
    "datiPerFonte": {
      "gardentrack": {
        "id": "grape",
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          }
        }
      }
    },
    "alias": [
      "Grape",
      "grape"
    ]
  },
  {
    "idFontePrincipale": "asparagus",
    "nome": "Asparago",
    "specie": "Asparagus officinalis",
    "categoria": "ortaggi",
    "alias": [
      "asparagus",
      "Asparagus",
      "Asparagus",
      "Asparagus"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 14,
            "min": 10
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          },
          "days_to_germination": 21
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "asparagus",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": 14,
          "max": 21
        },
        "germination_soil_temp_f": {
          "min": 60,
          "max": 85
        },
        "planting": {
          "anchor": "soil_workable",
          "weeks": {
            "min": 0,
            "max": 4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "chickpea",
    "nome": "Cece",
    "specie": "Cicer arietinum",
    "categoria": "ortaggi",
    "alias": [
      "chickpea",
      "ceci",
      "Chickpea (garbanzo bean)",
      "Chickpea",
      "Chickpea (Garbanzo Bean)"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -21
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "chickpea",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 6,
          "max": 12
        },
        "germination_soil_temp_f": {
          "min": 50,
          "max": 75
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -2,
            "max": 0
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "watermelon",
    "nome": "Anguria",
    "specie": "Citrullus lanatus",
    "categoria": "ortaggi",
    "alias": [
      "watermelon",
      "Watermelon",
      "Watermelon",
      "Watermelon"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 4,
            "min": 3
          },
          "transplant_days_after_last_frost": 14,
          "direct_sow_days_relative_last_frost": 14,
          "days_to_germination": {
            "max": 10,
            "min": 3
          }
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "watermelon",
        "sow_method": "direct",
        "sun": "full",
        "days_to_germination": {
          "min": 3,
          "max": 10
        },
        "germination_soil_temp_f": {
          "min": 70,
          "max": 95
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": 1,
            "max": 3
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "melon",
    "nome": "Melone",
    "specie": "Cucumis melo",
    "categoria": "ortaggi",
    "alias": [
      "melon",
      "Melon (muskmelon/cantaloupe)",
      "Melon"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 2
          },
          "transplant_days_after_last_frost": 14,
          "direct_sow_days_relative_last_frost": 14,
          "days_to_germination": {
            "max": 10,
            "min": 4
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "turnips",
    "nome": "Rapa",
    "specie": "Brassica rapa Rapifera Group",
    "categoria": "ortaggi",
    "alias": [
      "turnips",
      "rape",
      "Turnips",
      "Turnip"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "direct_sow_days_relative_last_frost": {
            "max": -14,
            "min": -21
          },
          "fall_sow_calendar": [
            {
              "curation_status": "source_verified",
              "from": "08-01",
              "not_recommended": false,
              "place": "South Carolina — Piedmont",
              "to": "09-15"
            },
            {
              "curation_status": "source_verified",
              "from": "08-01",
              "not_recommended": false,
              "place": "South Carolina — Coastal Plain",
              "to": "09-30"
            }
          ],
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "fennel",
    "nome": "Finocchio",
    "specie": "Foeniculum vulgare",
    "categoria": "ortaggi",
    "alias": [
      "fennel",
      "finocchi",
      "Fennel",
      "Fennel"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 4
          },
          "direct_sow_days_relative_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 10,
            "min": 7
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "celeriac",
    "nome": "Sedano rapa",
    "specie": "Apium graveolens var. rapaceum",
    "categoria": "ortaggi",
    "alias": [
      "celeriac",
      "Celeriac (celery root)",
      "Celeriac",
      "Celeriac"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 10,
            "min": 8
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 21,
            "min": 0
          },
          "days_to_germination": {
            "max": 21,
            "min": 14
          }
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "celeriac",
        "sow_method": "indoor-start",
        "sun": "full",
        "days_to_germination": {
          "min": 10,
          "max": 21
        },
        "germination_soil_temp_f": {
          "min": 60,
          "max": 70
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": -10,
            "max": -8
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "lemon-balm",
    "nome": "Melissa",
    "specie": "Melissa officinalis",
    "categoria": "aromatiche",
    "alias": [
      "lemon-balm",
      "cedronella",
      "melissa limoncella",
      "Lemon Balm",
      "Lemon Balm"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 6,
            "min": 4
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -14
          },
          "days_to_germination": {
            "max": 21,
            "min": 10
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "marjoram",
    "nome": "Maggiorana",
    "specie": "Origanum majorana (syn. Majorana hortensis)",
    "categoria": "aromatiche",
    "alias": [
      "marjoram",
      "Sweet Marjoram",
      "Sweet Marjoram"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "tarragon",
    "nome": "Dragoncello",
    "specie": "Artemisia dracunculus var. sativa",
    "categoria": "aromatiche",
    "alias": [
      "tarragon",
      "French Tarragon",
      "French Tarragon",
      "French Tarragon"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          }
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "tarragon",
        "sow_method": "cutting",
        "sun": "full",
        "days_to_germination": {
          "min": 14,
          "max": 21
        },
        "germination_soil_temp_f": {
          "min": 60,
          "max": 70
        },
        "planting": {
          "anchor": "spring",
          "weeks": {
            "min": 0,
            "max": 4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "chamomile",
    "nome": "Camomilla",
    "specie": "Matricaria chamomilla",
    "categoria": "aromatiche",
    "alias": [
      "chamomile",
      "German Chamomile",
      "German Chamomile"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "start_indoors_weeks_before_last_frost": {
            "max": 8,
            "min": 6
          },
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": 0
          },
          "direct_sow_days_relative_last_frost": {
            "max": 0,
            "min": -14
          },
          "days_to_germination": {
            "max": 14,
            "min": 7
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "tulip",
    "nome": "Tulipano",
    "specie": "Tulipa spp.",
    "categoria": "fiori",
    "alias": [
      "tulip",
      "Tulip"
    ],
    "datiPerFonte": {
      "openplantdb": {
        "id": "tulip",
        "sow_method": "bulb",
        "sun": "full",
        "days_to_germination": null,
        "germination_soil_temp_f": null,
        "planting": {
          "anchor": "fall",
          "weeks": {
            "min": -8,
            "max": -4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "daffodil",
    "nome": "Narciso",
    "specie": "Narcissus spp.",
    "categoria": "fiori",
    "alias": [
      "daffodil",
      "Daffodil"
    ],
    "datiPerFonte": {
      "openplantdb": {
        "id": "daffodil",
        "sow_method": "bulb",
        "sun": "full",
        "days_to_germination": null,
        "germination_soil_temp_f": null,
        "planting": {
          "anchor": "fall",
          "weeks": {
            "min": -8,
            "max": -4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "hyacinth",
    "nome": "Giacinto",
    "specie": "Hyacinthus orientalis",
    "categoria": "fiori",
    "alias": [
      "hyacinth",
      "Hyacinth"
    ],
    "datiPerFonte": {
      "openplantdb": {
        "id": "hyacinth",
        "sow_method": "bulb",
        "sun": "full",
        "days_to_germination": null,
        "germination_soil_temp_f": null,
        "planting": {
          "anchor": "fall",
          "weeks": {
            "min": -8,
            "max": -4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "dahlia",
    "nome": "Dalia",
    "specie": "Dahlia pinnata",
    "categoria": "fiori",
    "alias": [
      "dahlia",
      "Dahlia"
    ],
    "datiPerFonte": {
      "openplantdb": {
        "id": "dahlia",
        "sow_method": "tuber",
        "sun": "full",
        "days_to_germination": null,
        "germination_soil_temp_f": null,
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": 0,
            "max": 2
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "peony",
    "nome": "Peonia",
    "specie": "Paeonia lactiflora",
    "categoria": "fiori",
    "alias": [
      "peony",
      "Peony"
    ],
    "datiPerFonte": {
      "openplantdb": {
        "id": "peony",
        "sow_method": "division",
        "sun": "full",
        "days_to_germination": null,
        "germination_soil_temp_f": null,
        "planting": {
          "anchor": "fall",
          "weeks": {
            "min": -6,
            "max": -4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "hydrangea",
    "nome": "Ortensia",
    "specie": "Hydrangea macrophylla",
    "categoria": "fiori",
    "alias": [
      "hydrangea",
      "Bigleaf Hydrangea"
    ],
    "datiPerFonte": {
      "openplantdb": {
        "id": "hydrangea",
        "sow_method": "transplant",
        "sun": "partial",
        "days_to_germination": null,
        "germination_soil_temp_f": null,
        "planting": {
          "anchor": "spring",
          "weeks": {
            "min": 0,
            "max": 4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "bougainvillea",
    "nome": "Bouganville",
    "specie": "Bougainvillea glabra",
    "categoria": "fiori",
    "alias": [
      "bougainvillea",
      "Bougainvillea"
    ],
    "datiPerFonte": {
      "openplantdb": {
        "id": "bougainvillea",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": null,
        "germination_soil_temp_f": null,
        "planting": {
          "anchor": "spring",
          "weeks": {
            "min": 2,
            "max": 8
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "pomegranate",
    "nome": "Melograno",
    "specie": "Punica granatum",
    "categoria": "piante_da_frutto",
    "alias": [
      "pomegranate",
      "Pomegranate",
      "Pomegranate",
      "Pomegranate"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 30,
            "min": 0
          }
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "pomegranate",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": 0,
            "max": 4
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "apricot",
    "nome": "Albicocco",
    "specie": "Prunus armeniaca",
    "categoria": "piante_da_frutto",
    "alias": [
      "apricot",
      "Apricot",
      "Apricot",
      "Apricot"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 14,
            "min": -28
          }
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "apricot",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "spring",
          "weeks": {
            "min": -6,
            "max": -2
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "kiwi",
    "nome": "Kiwi",
    "specie": "Actinidia arguta / Actinidia deliciosa",
    "categoria": "piante_da_frutto",
    "alias": [
      "kiwi",
      "Kiwi",
      "Kiwi"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 21,
            "min": 0
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "blackberry",
    "nome": "Rovo da more",
    "specie": "Rubus fruticosus agg.",
    "categoria": "piante_da_frutto",
    "alias": [
      "blackberry",
      "more",
      "mora di rovo",
      "Blackberry",
      "Blackberry"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": -28,
            "min": -42
          }
        },
        "sun": "full_sun"
      }
    }
  },
  {
    "idFontePrincipale": "mandarin",
    "nome": "Mandarino",
    "specie": "Citrus reticulata",
    "categoria": "piante_da_frutto",
    "alias": [
      "mandarin",
      "Mandarin",
      "Mandarin",
      "Mandarin / Tangerine"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 42,
            "min": 0
          }
        },
        "sun": "full_sun"
      },
      "openplantdb": {
        "id": "mandarin",
        "sow_method": "transplant",
        "sun": "full",
        "days_to_germination": {
          "min": null,
          "max": null
        },
        "germination_soil_temp_f": {
          "min": null,
          "max": null
        },
        "planting": {
          "anchor": "last_frost",
          "weeks": {
            "min": 2,
            "max": 8
          }
        }
      }
    }
  },
  {
    "idFontePrincipale": "orange",
    "nome": "Arancio",
    "specie": "Citrus × sinensis",
    "categoria": "piante_da_frutto",
    "alias": [
      "orange",
      "Orange",
      "Orange"
    ],
    "datiPerFonte": {
      "gardentrack": {
        "datiTempiOriginali": {
          "transplant_days_after_last_frost": {
            "max": 60,
            "min": 0
          }
        },
        "sun": "full_sun"
      }
    }
  }
];
